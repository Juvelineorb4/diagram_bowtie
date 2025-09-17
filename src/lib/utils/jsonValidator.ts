/**
 * Validador para estructura JSON específica de Hazard Elements
 */

export interface HazardElementStructure {
    hazard: string;
    element: string;
    threat_actions: Array<{
        name: string;
        actors: string;
        IEF: string;
        controls: Array<{
            name: string;
            status: string;
        }>;
    }>;
    consequences: Array<{
        name: string;
        severity: string;
        failure_mode: string;
        safeguards: Array<{
            name: string;
            status: string;
        }>;
    }>;
}

/**
 * Valida si un objeto tiene la estructura requerida
 */
export function validateHazardElementStructure(obj: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Verificar que sea un objeto
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
        return { isValid: false, errors: ['El JSON debe ser un objeto'] };
    }

    // Verificar propiedades raíz requeridas
    const requiredRootProps = ['hazard', 'element', 'threat_actions', 'consequences'];
    for (const prop of requiredRootProps) {
        if (!(prop in obj)) {
            errors.push(`Falta la propiedad requerida: "${prop}"`);
        }
    }

    // Validar hazard
    if ('hazard' in obj && typeof obj.hazard !== 'string') {
        errors.push('"hazard" debe ser un string');
    }

    // Validar element
    if ('element' in obj && typeof obj.element !== 'string') {
        errors.push('"element" debe ser un string');
    }

    // Validar threat_actions
    if ('threat_actions' in obj) {
        if (!Array.isArray(obj.threat_actions)) {
            errors.push('"threat_actions" debe ser un array');
        } else {
            obj.threat_actions.forEach((action: any, index: number) => {
                if (!action || typeof action !== 'object') {
                    errors.push(`threat_actions[${index}] debe ser un objeto`);
                    return;
                }

                // Propiedades requeridas en threat_action
                const requiredActionProps = ['name', 'actors', 'IEF', 'controls'];
                for (const prop of requiredActionProps) {
                    if (!(prop in action)) {
                        errors.push(`Falta la propiedad "${prop}" en threat_actions[${index}]`);
                    }
                }

                // Validar tipos
                if ('name' in action && typeof action.name !== 'string') {
                    errors.push(`threat_actions[${index}].name debe ser un string`);
                }
                if ('actors' in action && typeof action.actors !== 'string') {
                    errors.push(`threat_actions[${index}].actors debe ser un string`);
                }
                if ('IEF' in action && typeof action.IEF !== 'string') {
                    errors.push(`threat_actions[${index}].IEF debe ser un string`);
                }

                // Validar controls
                if ('controls' in action) {
                    if (!Array.isArray(action.controls)) {
                        errors.push(`threat_actions[${index}].controls debe ser un array`);
                    } else {
                        action.controls.forEach((control: any, controlIndex: number) => {
                            if (!control || typeof control !== 'object') {
                                errors.push(`threat_actions[${index}].controls[${controlIndex}] debe ser un objeto`);
                                return;
                            }

                            if (!('name' in control) || typeof control.name !== 'string') {
                                errors.push(`threat_actions[${index}].controls[${controlIndex}].name debe ser un string`);
                            }
                            if (!('status' in control) || typeof control.status !== 'string') {
                                errors.push(`threat_actions[${index}].controls[${controlIndex}].status debe ser un string`);
                            }
                        });
                    }
                }
            });
        }
    }

    // Validar consequences
    if ('consequences' in obj) {
        if (!Array.isArray(obj.consequences)) {
            errors.push('"consequences" debe ser un array');
        } else {
            obj.consequences.forEach((consequence: any, index: number) => {
                if (!consequence || typeof consequence !== 'object') {
                    errors.push(`consequences[${index}] debe ser un objeto`);
                    return;
                }

                // Propiedades requeridas en consequence
                const requiredConsequenceProps = ['name', 'severity', 'failure_mode', 'safeguards'];
                for (const prop of requiredConsequenceProps) {
                    if (!(prop in consequence)) {
                        errors.push(`Falta la propiedad "${prop}" en consequences[${index}]`);
                    }
                }

                // Validar tipos
                if ('name' in consequence && typeof consequence.name !== 'string') {
                    errors.push(`consequences[${index}].name debe ser un string`);
                }
                if ('severity' in consequence && typeof consequence.severity !== 'string') {
                    errors.push(`consequences[${index}].severity debe ser un string`);
                }
                if ('failure_mode' in consequence && typeof consequence.failure_mode !== 'string') {
                    errors.push(`consequences[${index}].failure_mode debe ser un string`);
                }

                // Validar safeguards
                if ('safeguards' in consequence) {
                    if (!Array.isArray(consequence.safeguards)) {
                        errors.push(`consequences[${index}].safeguards debe ser un array`);
                    } else {
                        consequence.safeguards.forEach((safeguard: any, safeguardIndex: number) => {
                            if (!safeguard || typeof safeguard !== 'object') {
                                errors.push(`consequences[${index}].safeguards[${safeguardIndex}] debe ser un objeto`);
                                return;
                            }

                            if (!('name' in safeguard) || typeof safeguard.name !== 'string') {
                                errors.push(`consequences[${index}].safeguards[${safeguardIndex}].name debe ser un string`);
                            }
                            if (!('status' in safeguard) || typeof safeguard.status !== 'string') {
                                errors.push(`consequences[${index}].safeguards[${safeguardIndex}].status debe ser un string`);
                            }
                        });
                    }
                }
            });
        }
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Función helper para validar JSON string
 */
export function validateJsonString(jsonString: string): { isValid: boolean; errors: string[] } {
    try {
        const parsed = JSON.parse(jsonString);
        return validateHazardElementStructure(parsed);
    } catch (error) {
        return {
            isValid: false,
            errors: [`JSON inválido: ${error instanceof Error ? error.message : 'Error de parsing'}`]
        };
    }
}
