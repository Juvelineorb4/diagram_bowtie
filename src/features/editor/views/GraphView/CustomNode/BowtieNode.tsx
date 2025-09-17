import React from "react";
import { useComputedColorScheme } from "@mantine/core";
import styled from "styled-components";
import type { CustomNodeProps } from ".";
import { TextRenderer } from "./TextRenderer";
import * as Styled from "./styles";

// Colores por tipo (se mantienen)
const BowtieNodeColors = {
    center: {
        light: { bg: "#FEF3C7", border: "#F59E0B", text: "#92400E" },
        dark: { bg: "#451A03", border: "#F59E0B", text: "#FEF3C7" },
    },
    threat: {
        light: {
            bg: "linear-gradient(145deg, #0033A0 0%, #1D4ED8 55%, #2563EB 100%)",
            border: "#001F6B",
            text: "#E0E7FF",
        },
        dark: {
            bg: "linear-gradient(145deg, #001A66 0%, #1239B4 55%, #1E40AF 100%)",
            border: "#022f78",
            text: "#DBEAFE",
        },
    },
    consequence: {
        light: { bg: "#DBEAFE", border: "#3B82F6", text: "#1E40AF" },
        dark: { bg: "#1E3A8A", border: "#3B82F6", text: "#DBEAFE" },
    },
    control: {
        light: { bg: "#D1FAE5", border: "#10B981", text: "#065F46" },
        dark: { bg: "#064E3B", border: "#10B981", text: "#D1FAE5" },
    },
    safeguard: {
        light: { bg: "#E0E7FF", border: "#8B5CF6", text: "#5B21B6" },
        dark: { bg: "#4C1D95", border: "#8B5CF6", text: "#E0E7FF" },
    },
    junction: {
        light: { bg: "transparent", border: "transparent", text: "transparent" },
        dark: { bg: "transparent", border: "transparent", text: "transparent" },
    },
} as const;

/* ========== Junction (cuadrito visible) ========== */
const StyledJunctionBox = styled.div`
  width: 100%;
  height: 100%;
  background: #6b7280;         /* gris medio */
  border: 1.5px solid #4b5563; /* gris más oscuro */
  border-radius: 2px;
  box-shadow: 0 0 0 1px #6b7280; /* leve halo para que destaque sobre el grid */
`;

/* ===================== Centro ===================== */
const StyledCenterInner = styled.div`
  display: flex; align-items: center; justify-content: center; text-align: center;
  background: #ffffff; border: 2px solid rgba(0,0,0,0.6); box-shadow: 0 2px 6px rgba(0,0,0,0.25);
  border-radius: 8px; padding: 10px 12px; margin: auto; font-weight: 800; line-height: 1.15; color: #111;
  position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 72%; height: 72%; z-index: 1;
`;

/* ===================== Threat ===================== */
const ThreatBox = styled.div`
  position: absolute; inset: 0;   /* ocupa todo el nodo */
  background: #ffffff; color: #111827;
  border: 3px solid #1e3a8a; border-radius: 10px;
  box-shadow: 0 4px 10px rgba(2, 6, 23, 0.18);
  padding: 10px 10px 8px 10px;
  display: flex; flex-direction: column; gap: 6px;
`;
const ThreatDescription = styled.div`
  font-size: 12px; line-height: 1.35; font-weight: 600; color: #111827; text-align: left;
`;
const ThreatActorsBar = styled.div`
  margin-top: 2px; padding: 6px 8px;
  border-top: 1px solid #e5e7eb; border-bottom: 1px solid #e5e7eb;
  color: #1d4ed8; font-weight: 700; font-size: 12px; text-align: center;
`;
const ThreatIEFBar = styled.div`
  margin-top: auto; padding: 6px 8px; background: #fde047; border: 2px solid #eab308; border-radius: 6px;
  color: #111827; font-weight: 800; font-size: 12px; text-align: center;
`;

/* ===================== Control ===================== */
const ControlBox = styled.div`
  position: absolute; inset: 0;   /* ocupa todo el nodo */
  background: #ffffff; color: #111827;
  border: 2px solid #9ca3af; border-radius: 8px; box-shadow: 0 3px 8px rgba(0,0,0,0.15);
  padding: 12px 10px;
  display: flex; flex-direction: column; gap: 8px;
`;
const ControlTopTab = styled.div`
  position: absolute; top: -12px; left: 50%; transform: translateX(-50%);
  width: 22px; height: 24px; border-radius: 6px;
  background: linear-gradient(180deg, #a7f3d0 0%, #10b981 55%, #065f46 100%);
  border: 2px solid #065f46; box-shadow: 0 2px 4px rgba(0,0,0,0.2);
`;
const ControlHeader = styled.div`
  font-weight: 700; font-size: 12px; line-height: 1.3; color: #111827; text-align: left;
`;
const ControlBand = styled.div`
  padding: 6px 8px; text-align: center;
  background: #059669; color: #ffffff; font-weight: 800; font-size: 12px; border-radius: 4px;
`;
const ControlDivider = styled.div` height: 1px; background: #e5e7eb; width: 100%; `;
const ControlFooter = styled.div` font-size: 12px; line-height: 1.3; color: #111827; font-weight: 600; text-align: left; `;

/* ===================== Consequence ===================== */
const ConsequenceBox = styled.div`
  position: absolute; inset: 0;   /* ocupa todo el nodo */
  background: linear-gradient(180deg, #ff3737 0%, #ff2a2a 45%, #e01111 100%);
  border: 2px solid #7f1d1d; border-radius: 10px; box-shadow: 0 4px 10px rgba(127,29,29,0.35);
  padding: 8px; /* marco rojo interno */
  display: flex; flex-direction: column;
`;
const ConsequencePanel = styled.div`
  background: #ffffff; border: 2px solid #b91c1c; border-radius: 6px;
  width: 100%; height: 100%; display: flex; flex-direction: column; overflow: hidden;
`;
const ConsequenceRow = styled.div<{ $variant?: "top" | "mid" | "bot" }>`
  padding: 8px 10px; width: 100%; text-align: center; color: #111827; font-size: 12px; line-height: 1.3;
  font-weight: ${({ $variant }) => ($variant === "top" ? 800 : 600)};
  font-style: ${({ $variant }) => ($variant === "mid" ? "italic" : "normal")};
  & + & { border-top: 1px solid #d1d5db; }
`;

/* ===================== Safeguard ===================== */
const SafeguardBox = styled.div`
  position: absolute; inset: 0;   /* ocupa todo el nodo */
  background: #ffffff; color: #111827;
  border: 2px solid #9ca3af; border-radius: 8px; box-shadow: 0 3px 8px rgba(0,0,0,0.15);
  padding: 12px 10px;
  display: flex; flex-direction: column; gap: 8px;
`;
const SafeguardTopTab = styled.div`
  position: absolute; top: -12px; left: 50%; transform: translateX(-50%);
  width: 22px; height: 24px; border-radius: 6px;
  background: linear-gradient(180deg, #f0abfc 0%, #c026d3 55%, #86198f 100%);
  border: 2px solid #86198f; box-shadow: 0 2px 4px rgba(0,0,0,0.22);
`;
const SafeguardHeader = styled.div`
  font-weight: 700; font-size: 12px; line-height: 1.3; color: #111827; text-align: left;
`;
const SafeguardBand = styled.div`
  padding: 6px 8px; text-align: center; background: #a21caf; color: #ffffff; font-weight: 800; font-size: 12px; border-radius: 4px;
`;
const SafeguardDivider = styled.div` height: 1px; background: #e5e7eb; width: 100%; `;
const SafeguardFooter = styled.div` font-size: 12px; line-height: 1.3; color: #111827; font-weight: 600; text-align: left; `;

/* ======================= Wrapper común ======================== */
const StyledBowtieNodeWrapper = styled.div<{
    $bowtieType: keyof typeof BowtieNodeColors;
    $isDark: boolean;
}>`
  display: flex; flex-direction: column; justify-content: flex-start; align-items: flex-start;
  height: 100%; width: 100%; overflow: hidden;
  padding: 0;                         /* ocupa 100% del rect del nodo */
  position: relative;                 /* posicionar tarjetas absolutas */

  border-radius: ${({ $bowtieType }) =>
        $bowtieType === "center" ? "9999px"
            : $bowtieType === "threat" || $bowtieType === "consequence" ? "8px" : "6px"};

  background: ${({ $bowtieType, $isDark }) =>
        $bowtieType === "center"
            ? "radial-gradient(ellipse at center, #ff3b2f 0%, #ff8a00 55%, #ff2d2d 100%)"
            : $bowtieType === "control" || $bowtieType === "consequence" || $bowtieType === "safeguard" || $bowtieType === "junction"
                ? "transparent"
                : BowtieNodeColors[$bowtieType][$isDark ? "dark" : "light"].bg};

  border: 2px solid
    ${({ $bowtieType, $isDark }) =>
        $bowtieType === "control" || $bowtieType === "consequence" || $bowtieType === "safeguard" || $bowtieType === "junction"
            ? "transparent"
            : BowtieNodeColors[$bowtieType][$isDark ? "dark" : "light"].border};

  box-shadow: ${({ $bowtieType }) =>
        $bowtieType === "center" ? "0 6px 14px rgba(0,0,0,0.25)" : "0 2px 8px rgba(0,0,0,0.1)"};

  transition: all 0.2s ease;
`;

// Títulos por tipo
const BowtieNodeTitles = {
    center: "HAZARD ELEMENT",
    threat: "THREAT ACTION",
    consequence: "CONSEQUENCE",
    control: "CONTROL",
    safeguard: "SAFEGUARD",
    junction: "",
} as const;

export const BowtieNode = ({ node, x, y }: CustomNodeProps) => {
    const { text, width, height } = node;
    const colorScheme = useComputedColorScheme();
    const isDark = colorScheme === "dark";
    const bowtieNode = node as any;
    const bowtieType = bowtieNode.bowtieType || "center";

    // Junction: ahora mostramos el cuadrito
    if (bowtieType === "junction") {
        return (
            <Styled.StyledForeignObject
                data-id={`node-${node.id}`}
                width={width}
                height={height}
                x={0}
                y={0}
            >
                <StyledJunctionBox />
            </Styled.StyledForeignObject>
        );
    }

    return (
        <Styled.StyledForeignObject data-id={`node-${node.id}`} width={width} height={height} x={0} y={0}>
            <StyledBowtieNodeWrapper data-x={x} data-y={y} data-key={JSON.stringify(text)} $bowtieType={bowtieType} $isDark={isDark}>
                {/* Centro */}
                {bowtieType === "center" && (
                    <StyledCenterInner>
                        <div>{text.map((row: any, i: number) => (<div key={i}>{row.value}</div>))}</div>
                    </StyledCenterInner>
                )}

                {/* Threat */}
                {bowtieType === "threat" && (
                    <ThreatBox>
                        <ThreatDescription>
                            {text
                                .filter((r: any) => String(r.key || "").toLowerCase() !== "actors" && String(r.key || "").toLowerCase() !== "ief")
                                .map((row: any, i: number) => (<div key={i}><TextRenderer>{row.value}</TextRenderer></div>))}
                        </ThreatDescription>

                        {text.some((r: any) => String(r.key || "").toLowerCase() === "actors") && (
                            <ThreatActorsBar>
                                {(() => {
                                    const row = text.find((r: any) => String(r.key || "").toLowerCase() === "actors");
                                    return <>{row.key ? `${row.key}: ` : ""}<TextRenderer>{row.value}</TextRenderer></>;
                                })()}
                            </ThreatActorsBar>
                        )}

                        {text.some((r: any) => String(r.key || "").toLowerCase() === "ief") && (
                            <ThreatIEFBar>
                                {(() => {
                                    const row = text.find((r: any) => String(r.key || "").toLowerCase() === "ief");
                                    return <>{row.key ? `${row.key}: ` : ""}<TextRenderer>{row.value}</TextRenderer></>;
                                })()}
                            </ThreatIEFBar>
                        )}
                    </ThreatBox>
                )}

                {/* Control */}
                {bowtieType === "control" && (
                    <ControlBox>
                        <ControlTopTab />
                        {(() => {
                            const nameRow = text.find((r: any) => String(r.key || "").toLowerCase() === "name");
                            const statusRow = text.find((r: any) => String(r.key || "").toLowerCase() === "status");
                            const rest = text.filter((r: any) => !["name", "status"].includes(String(r.key || "").toLowerCase()));
                            return (
                                <>
                                    <ControlHeader>
                                        <TextRenderer>{nameRow ? nameRow.value : (text[0]?.value ?? "")}</TextRenderer>
                                    </ControlHeader>
                                    <ControlBand>
                                        <TextRenderer>{statusRow ? (statusRow.key ? `${statusRow.key}: ${statusRow.value}` : statusRow.value) : "STATUS: Implemented"}</TextRenderer>
                                    </ControlBand>
                                    <ControlDivider />
                                    <ControlFooter>
                                        {rest.map((row: any, i: number) => (<div key={i}><TextRenderer>{row.value}</TextRenderer></div>))}
                                    </ControlFooter>
                                </>
                            );
                        })()}
                    </ControlBox>
                )}

                {/* Consequence */}
                {bowtieType === "consequence" && (
                    <ConsequenceBox>
                        <ConsequencePanel>
                            {(() => {
                                const lower = (s: string) => String(s || "").toLowerCase();
                                const nameRow = text.find((r: any) => lower(r.key) === "name");
                                const midRow = text.find((r: any) => ["failure_mode", "failure mode", "effect", "impact"].includes(lower(r.key)));
                                const sevRow = text.find((r: any) => lower(r.key) === "severity");

                                const valuesOnly = text.map((r: any) => r.value).filter(Boolean);
                                const topText = nameRow?.value ?? valuesOnly[0] ?? "";
                                const midText = midRow?.value ?? valuesOnly[1] ?? "";
                                const botText = sevRow?.value ?? valuesOnly[2] ?? "";

                                return (
                                    <>
                                        <ConsequenceRow $variant="top"><TextRenderer>{topText}</TextRenderer></ConsequenceRow>
                                        <ConsequenceRow $variant="mid"><em><TextRenderer>{midText}</TextRenderer></em></ConsequenceRow>
                                        <ConsequenceRow $variant="bot"><TextRenderer>{botText}</TextRenderer></ConsequenceRow>
                                    </>
                                );
                            })()}
                        </ConsequencePanel>
                    </ConsequenceBox>
                )}

                {/* Safeguard */}
                {bowtieType === "safeguard" && (
                    <SafeguardBox>
                        <SafeguardTopTab />
                        {(() => {
                            const nameRow = text.find((r: any) => String(r.key || "").toLowerCase() === "name");
                            const statusRow = text.find((r: any) => String(r.key || "").toLowerCase() === "status");
                            const rest = text.filter((r: any) => !["name", "status"].includes(String(r.key || "").toLowerCase()));
                            return (
                                <>
                                    <SafeguardHeader>
                                        <TextRenderer>{nameRow ? nameRow.value : (text[0]?.value ?? "")}</TextRenderer>
                                    </SafeguardHeader>
                                    <SafeguardBand>
                                        <TextRenderer>{statusRow ? (statusRow.key ? `${statusRow.key}: ${statusRow.value}` : statusRow.value) : "STATUS: Implemented"}</TextRenderer>
                                    </SafeguardBand>
                                    <SafeguardDivider />
                                    <SafeguardFooter>
                                        {rest.map((row: any, i: number) => (<div key={i}><TextRenderer>{row.value}</TextRenderer></div>))}
                                    </SafeguardFooter>
                                </>
                            );
                        })()}
                    </SafeguardBox>
                )}

                {/* Otros tipos (fallback) */}
                {bowtieType !== "center" && bowtieType !== "threat" && bowtieType !== "control" && bowtieType !== "consequence" && bowtieType !== "safeguard" && (
                    <>
                        <StyledBowtieNodeTitle $bowtieType={bowtieType} $isDark={isDark}>
                            {BowtieNodeTitles[bowtieType as keyof typeof BowtieNodeTitles]}
                        </StyledBowtieNodeTitle>
                        <StyledBowtieNodeContent $bowtieType={bowtieType} $isDark={isDark}>
                            {text.map((row: any, index: number) => (
                                <StyledBowtieNodeRow key={index}>
                                    {row.key && <span className="key">{row.key}:</span>}
                                    <span className="value"><TextRenderer>{row.value}</TextRenderer></span>
                                </StyledBowtieNodeRow>
                            ))}
                        </StyledBowtieNodeContent>
                    </>
                )}
            </StyledBowtieNodeWrapper>
        </Styled.StyledForeignObject>
    );
};
