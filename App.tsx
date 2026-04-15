import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Button, ScrollView } from "react-native";
import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { Especialidade } from "./src/types/especialidade";
import { Paciente } from "./src/types/paciente";
import { Medico } from "./src/interfaces/medico";
import { Consulta } from "./src/interfaces/consulta";

// Chave padrão usada para identificar os dados no AsyncStorage
const STORAGE_KEY = "@consultas:consulta_atual";

export default function App() {
  const cardiologia: Especialidade = {
    id: 1,
    nome: "Cardiologia",
    descricao: "Cuidados com o coração",
  };

  const medico1: Medico = {
    id: 1,
    nome: "Dr. Roberto Silva",
    crm: "CRM12345",
    especialidade: cardiologia,
    ativo: true,
  };

  const paciente1: Paciente = {
    id: 1,
    nome: "Carlos Andrade",
    cpf: "123.456.789-00",
    email: "carlos@email.com",
    telefone: "(11) 98765-4321",
  };

  const consultaInicial: Consulta = {
    id: 1,
    medico: medico1,
    paciente: paciente1,
    data: new Date(2026, 2, 10),
    valor: 350,
    status: "agendada",
    observacoes: "Consulta de rotina",
  };

  // Gerenciamento de estado: controla os dados da consulta em tempo real
  const [consulta, setConsulta] = useState<Consulta>(consultaInicial);

  // Integração: carrega os dados persistidos ao iniciar o app (array vazio = executa só uma vez)
  useEffect(() => {
    async function carregar() {
      try {
        // Recupera os dados salvos no AsyncStorage usando a chave padrão
        const dados = await AsyncStorage.getItem(STORAGE_KEY);
        if (dados) {
          // Converte o JSON string de volta para objeto e restaura o tipo Date
          const parsed = JSON.parse(dados);
          parsed.data = new Date(parsed.data);
          setConsulta(parsed);
        }
      } catch (e) {
        console.log("Erro ao carregar");
      }
    }
    carregar();
  }, []);

  // Integração: salva automaticamente sempre que o estado da consulta é atualizado
  useEffect(() => {
    async function salvar() {
      try {
        // Persiste os dados convertendo o objeto para JSON string
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(consulta));
      } catch (e) {
        console.log("Erro ao salvar");
      }
    }
    salvar();
  }, [consulta]);

  // Funcionalidade: confirma a consulta atualizando o estado (persiste automaticamente via useEffect)
  function confirmarConsulta() {
    setConsulta({ ...consulta, status: "confirmada" as const });
  }

  // Funcionalidade: cancela a consulta atualizando o estado (persiste automaticamente via useEffect)
  function cancelarConsulta() {
    setConsulta({ ...consulta, status: "cancelada" as const });
  }

  function formatarValor(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarData(data: Date) {
    return data.toLocaleDateString("pt-BR");
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.titulo}>Sistema de Consultas</Text>
          <Text style={styles.subtitulo}>Consulta #{consulta.id}</Text>
        </View>

        <View style={styles.card}>
          <View
            style={[
              styles.statusBadge,
              consulta.status === "confirmada" && styles.statusConfirmada,
              consulta.status === "cancelada" && styles.statusCancelada,
            ]}
          >
            <Text style={styles.statusTexto}>
              {consulta.status.toUpperCase()}
            </Text>
          </View>

          <View style={styles.secao}>
            <Text style={styles.label}>Médico</Text>
            <Text style={styles.valor}>{consulta.medico.nome}</Text>
            <Text style={styles.info}>CRM: {consulta.medico.crm}</Text>
            <Text style={styles.info}>
              {consulta.medico.especialidade.nome}
            </Text>
          </View>

          <View style={styles.secao}>
            <Text style={styles.label}>Paciente</Text>
            <Text style={styles.valor}>{consulta.paciente.nome}</Text>
            <Text style={styles.info}>CPF: {consulta.paciente.cpf}</Text>
            <Text style={styles.info}>Email: {consulta.paciente.email}</Text>
            {consulta.paciente.telefone && (
              <Text style={styles.info}>
                Tel: {consulta.paciente.telefone}
              </Text>
            )}
          </View>

          <View style={styles.secao}>
            <Text style={styles.label}>Dados da Consulta</Text>
            <Text style={styles.valor}>
              Data: {formatarData(consulta.data)}
            </Text>
            <Text style={styles.valor}>
              Valor: {formatarValor(consulta.valor)}
            </Text>
            {consulta.observacoes && (
              <Text style={styles.observacoes}>{consulta.observacoes}</Text>
            )}
          </View>

          {/* Funcionalidades: botões visíveis apenas quando a consulta está agendada */}
          <View style={styles.acoes}>
            {consulta.status === "agendada" && (
              <>
                <View style={styles.botaoContainer}>
                  <Button
                    title="Confirmar Consulta"
                    onPress={confirmarConsulta}
                    color="#4CAF50"
                  />
                </View>
                <View style={styles.botaoContainer}>
                  <Button
                    title="Cancelar Consulta"
                    onPress={cancelarConsulta}
                    color="#F44336"
                  />
                </View>
              </>
            )}

            {consulta.status === "confirmada" && (
              <View style={styles.mensagem}>
                <Text style={styles.mensagemTexto}>✓ Consulta confirmada!</Text>
              </View>
            )}

            {consulta.status === "cancelada" && (
              <View style={styles.mensagemCancelada}>
                <Text style={styles.mensagemTexto}>✗ Consulta cancelada</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
  },
  scrollContent: {
    padding: 20,
    gap: 16,
  },
  header: {
    marginBottom: 8,
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  subtitulo: {
    fontSize: 14,
    color: "#aaa",
    marginTop: 4,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  statusBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#FF9800",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  statusConfirmada: {
    backgroundColor: "#4CAF50",
  },
  statusCancelada: {
    backgroundColor: "#F44336",
  },
  statusTexto: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
  },
  secao: {
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 12,
    gap: 4,
  },
  label: {
    fontSize: 12,
    color: "#888",
    fontWeight: "600",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  valor: {
    fontSize: 15,
    color: "#222",
    fontWeight: "500",
  },
  info: {
    fontSize: 13,
    color: "#555",
  },
  observacoes: {
    fontSize: 13,
    color: "#555",
    fontStyle: "italic",
    marginTop: 4,
  },
  acoes: {
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 12,
  },
  botaoContainer: {
    borderRadius: 8,
    overflow: "hidden",
  },
  mensagem: {
    backgroundColor: "#E8F5E9",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  mensagemCancelada: {
    backgroundColor: "#FFEBEE",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  mensagemTexto: {
    fontWeight: "600",
    fontSize: 14,
    color: "#333",
  },
});