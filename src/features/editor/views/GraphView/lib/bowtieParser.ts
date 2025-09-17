/**
 * Parser específico para visualización Bowtie de Ciberseguridad
 * Estructura: threat_actions (izquierda) -> hazard+element (centro) -> consequences (derecha)
 */
import type { EdgeData, NodeData } from "../../../../../types/graph";
import type { HazardElementStructure } from "../../../../../lib/utils/jsonValidator";

export type BowtieGraph = {
    nodes: NodeData[];
    edges: EdgeData[];
};

export type BowtieNodeType =
    | "center"
    | "threat"
    | "consequence"
    | "control"
    | "safeguard"
    | "junction";

interface BowtieNodeData extends NodeData {
    bowtieType: BowtieNodeType;
    x?: number;
    y?: number;
}

export const bowtieParser = (json: string): BowtieGraph => {
    try {
        const data: HazardElementStructure = JSON.parse(json);
        const nodes: BowtieNodeData[] = [];
        const edges: EdgeData[] = [];
        let edgeId = 1;

        // Totales
        const totalThreatActions = data.threat_actions.length;
        const totalConsequences = data.consequences.length;
        const maxControlsPerThreat = Math.max(
            ...data.threat_actions.map(t => t.controls.length),
            1
        );
        const maxSafeguardsPerConsequence = Math.max(
            ...data.consequences.map(c => c.safeguards.length),
            1
        );

        // Espaciados
        const verticalSpacing = Math.max(80, 200 - (totalThreatActions + totalConsequences) * 5);
        const horizontalSpacing = Math.max(180, 300 - maxControlsPerThreat * 10);

        // Anchos fijos
        const FIXED_WIDTHS = {
            hazard: 300,
            threat: 300,
            control: 200,
            consequence: 200,
            safeguard: 200,
            junction: 10
        };

        // === NUEVO: parámetros de posición para afinar rápido ===
        // Threats: bien a la izquierda
        const THREAT_BASE_X = -700 - maxControlsPerThreat * (horizontalSpacing * 0.9);
        // Controls: más cerca del centro (a la derecha de los threats)
        const CONTROL_START_X = -140; // menos negativo => más a la derecha
        const CONTROL_STEP = horizontalSpacing * 0.75; // menor paso => quedan compactos

        // Altura dinámica simple
        const calculateDynamicHeight = (
            text: string,
            width: number,
            baseHeight: number = 40
        ): number => {
            const avgCharWidth = 7;
            const padding = 30;
            const lineHeight = 22;
            const usableWidth = width - padding;
            const charsPerLine = Math.floor(usableWidth / avgCharWidth);
            const estimatedLines = Math.max(1, Math.ceil(text.length / charsPerLine));
            return Math.max(baseHeight, estimatedLines * lineHeight + padding);
        };

        // 1) Center
        const centerText = [
            { key: "hazard", value: data.hazard, type: "string" as const },
            { key: "element", value: data.element, type: "string" as const }
        ];
        const centerNode: BowtieNodeData = {
            id: "center",
            text: centerText,
            width: FIXED_WIDTHS.hazard,
            height: calculateDynamicHeight(
                `${data.hazard} ${data.element}`,
                FIXED_WIDTHS.hazard,
                100
            ),
            path: ["center"],
            bowtieType: "center",
            x: 0,
            y: 0
        };
        nodes.push(centerNode);

        // 1.1) Junctions pegados al centro
        const leftJunctionNode: BowtieNodeData = {
            id: "left-junction",
            text: [{ key: null, value: "", type: "string" as const }],
            width: FIXED_WIDTHS.junction,
            height: FIXED_WIDTHS.junction,
            path: ["left-junction"],
            bowtieType: "junction",
            x: -8, // muy cerca del centro, lado izquierdo
            y: 0
        };
        nodes.push(leftJunctionNode);

        const rightJunctionNode: BowtieNodeData = {
            id: "right-junction",
            text: [{ key: null, value: "", type: "string" as const }],
            width: FIXED_WIDTHS.junction,
            height: FIXED_WIDTHS.junction,
            path: ["right-junction"],
            bowtieType: "junction",
            x: 8, // muy cerca del centro, lado derecho
            y: 0
        };
        nodes.push(rightJunctionNode);

        // Conexiones junction-center
        edges.push({ id: String(edgeId++), from: "left-junction", to: "center", text: "" });
        edges.push({ id: String(edgeId++), from: "center", to: "right-junction", text: "" });

        // 2) Threats (izquierda)
        const edgesControls: EdgeData[] = [];
        data.threat_actions.forEach((threat, threatIndex) => {
            const threatId = `threat-${threatIndex}`;
            const threatText = [
                { key: "name", value: threat.name, type: "string" as const },
                { key: "actors", value: threat.actors, type: "string" as const },
                { key: "IEF", value: threat.IEF, type: "string" as const }
            ];

            const threatNode: BowtieNodeData = {
                id: threatId,
                text: threatText,
                width: FIXED_WIDTHS.threat,
                height: calculateDynamicHeight(
                    `${threat.name} ${threat.actors} ${threat.IEF}`,
                    FIXED_WIDTHS.threat,
                    300
                ),
                path: ["threat_actions", threatIndex],
                bowtieType: "threat",
                x: THREAT_BASE_X, // más a la izquierda
                y: (threatIndex - (totalThreatActions - 1) / 2) * verticalSpacing
            };
            nodes.push(threatNode);

            // Si no hay controls, threat -> left-junction
            if (threat.controls.length === 0) {
                edgesControls.push({
                    id: String(edgeId++),
                    from: threatId,
                    to: "left-junction",
                    text: ""
                });
            }

            // 2.1) Controls en cadena (más a la derecha)
            threat.controls.forEach((control, controlIndex) => {
                const controlId = `control-${threatIndex}-${controlIndex}`;
                const controlText = [
                    { key: "name", value: control.name, type: "string" as const },
                    { key: "status", value: control.status, type: "string" as const }
                ];

                const controlNode: BowtieNodeData = {
                    id: controlId,
                    text: controlText,
                    width: FIXED_WIDTHS.control,
                    height: calculateDynamicHeight(
                        `${control.name} ${control.status}`,
                        FIXED_WIDTHS.control,
                        200
                    ),
                    path: ["threat_actions", threatIndex, "controls", controlIndex],
                    bowtieType: "control",
                    // >>> aquí va el “pegado a la derecha”
                    x: CONTROL_START_X + controlIndex * CONTROL_STEP,
                    y: (threatIndex - (totalThreatActions - 1) / 2) * verticalSpacing
                };
                nodes.push(controlNode);

                // conexiones en cadena
                if (controlIndex === 0) {
                    edges.push({ id: String(edgeId++), from: threatId, to: controlId, text: "" });
                } else {
                    const prev = `control-${threatIndex}-${controlIndex - 1}`;
                    edges.push({ id: String(edgeId++), from: prev, to: controlId, text: "" });
                }

                // último control -> left-junction
                if (controlIndex === threat.controls.length - 1) {
                    edgesControls.push({
                        id: String(edgeId++),
                        from: controlId,
                        to: "left-junction",
                        text: ""
                    });
                }
            });
        });

        // 3) Consequences (derecha)
        data.consequences.forEach((consequence, consequenceIndex) => {
            const consequenceId = `consequence-${consequenceIndex}`;
            const consequenceText = [
                { key: "name", value: consequence.name, type: "string" as const },
                { key: "severity", value: consequence.severity, type: "string" as const },
                { key: "failure_mode", value: consequence.failure_mode, type: "string" as const }
            ];

            const consequenceNode: BowtieNodeData = {
                id: consequenceId,
                text: consequenceText,
                width: FIXED_WIDTHS.consequence,
                height: calculateDynamicHeight(
                    `${consequence.name} ${consequence.severity} ${consequence.failure_mode}`,
                    FIXED_WIDTHS.consequence,
                    200
                ),
                path: ["consequences", consequenceIndex],
                bowtieType: "consequence",
                x: 600 + maxSafeguardsPerConsequence * horizontalSpacing,
                y: (consequenceIndex - (totalConsequences - 1) / 2) * verticalSpacing
            };
            nodes.push(consequenceNode);

            if (consequence.safeguards.length === 0) {
                edges.push({ id: String(edgeId++), from: "right-junction", to: consequenceId, text: "" });
            }

            // 3.1) Safeguards en cadena
            consequence.safeguards.forEach((safeguard, safeguardIndex) => {
                const safeguardId = `safeguard-${consequenceIndex}-${safeguardIndex}`;
                const safeguardText = [
                    { key: "name", value: safeguard.name, type: "string" as const },
                    { key: "status", value: safeguard.status, type: "string" as const }
                ];

                const safeguardNode: BowtieNodeData = {
                    id: safeguardId,
                    text: safeguardText,
                    width: FIXED_WIDTHS.safeguard,
                    height: calculateDynamicHeight(
                        `${safeguard.name} ${safeguard.status}`,
                        FIXED_WIDTHS.safeguard,
                        100
                    ),
                    path: ["consequences", consequenceIndex, "safeguards", safeguardIndex],
                    bowtieType: "safeguard",
                    x: 300 + safeguardIndex * horizontalSpacing,
                    y: (consequenceIndex - (totalConsequences - 1) / 2) * verticalSpacing
                };
                nodes.push(safeguardNode);

                if (safeguardIndex === 0) {
                    edges.push({ id: String(edgeId++), from: "right-junction", to: safeguardId, text: "" });
                } else {
                    const prev = `safeguard-${consequenceIndex}-${safeguardIndex - 1}`;
                    edges.push({ id: String(edgeId++), from: prev, to: safeguardId, text: "" });
                }

                // último safeguard -> consequence
                if (safeguardIndex === consequence.safeguards.length - 1) {
                    edges.push({ id: String(edgeId++), from: safeguardId, to: consequenceId, text: "" });
                }
            });
        });

        // Añadir edges acumulados (controls -> left-junction)
        edges.push(...edgesControls.reverse());

        return { nodes, edges };
    } catch (error) {
        console.error("Error parsing Bowtie structure:", error);
        return { nodes: [], edges: [] };
    }
};

// Validación de estructura
export const isBowtieStructure = (json: string): boolean => {
    try {
        const data = JSON.parse(json);
        return (
            data &&
            typeof data === "object" &&
            "hazard" in data &&
            "element" in data &&
            "threat_actions" in data &&
            "consequences" in data &&
            Array.isArray(data.threat_actions) &&
            Array.isArray(data.consequences)
        );
    } catch {
        return false;
    }
};
