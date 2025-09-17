import React from "react";
import { Button, List, Modal, Stack, Text, Title } from "@mantine/core";
import { MdError } from "react-icons/md";
import styled from "styled-components";
import useFile from "../../../store/useFile";

const StyledErrorIcon = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  color: #e03131;
  font-size: 48px;
  margin-bottom: 16px;
`;

const StyledErrorList = styled.div`
  max-height: 300px;
  overflow-y: auto;
  background: #f8f9fa;
  border-radius: 8px;
  padding: 12px;
  border-left: 4px solid #e03131;
`;

interface FormatErrorModalProps {
    opened: boolean;
    onClose: () => void;
}

export const FormatErrorModal = ({ opened, onClose }: FormatErrorModalProps) => {
    const validationErrors = useFile(state => state.validationErrors);
    return (
        <Modal
            opened={opened}
            onClose={onClose}
            title={null}
            centered
            size="lg"
            padding="xl"
        >
            <Stack align="center" gap="md">
                <StyledErrorIcon>
                    <MdError />
                </StyledErrorIcon>

                <Title order={2} c="red.7" ta="center">
                    Formato JSON No Válido
                </Title>

                <Text ta="center" c="gray.7" size="md">
                    El JSON no cumple con la estructura requerida para Hazard Elements.
                </Text>

                {validationErrors.length > 0 && (
                    <StyledErrorList>
                        <Text fw={600} size="sm" mb="xs" c="red.8">
                            Errores encontrados:
                        </Text>
                        <List size="sm" spacing="xs">
                            {validationErrors.map((error, index) => (
                                <List.Item key={index} c="gray.8">
                                    {error}
                                </List.Item>
                            ))}
                        </List>
                    </StyledErrorList>
                )}

                <Text size="sm" c="gray.6" ta="center" mt="md">
                    El JSON debe tener la estructura: hazard, element, threat_actions y consequences.
                </Text>

                <Button
                    onClick={onClose}
                    color="red"
                    variant="filled"
                    size="md"
                    mt="sm"
                >
                    Entendido
                </Button>
            </Stack>
        </Modal>
    );
};
