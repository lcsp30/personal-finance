import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  BannerFeedback,
  type FeedbackMensagem,
} from "@/components/BannerFeedback";
import { Botao } from "@/components/Botao";
import { CardSaldo } from "@/components/CardSaldo";
import { FormularioMovimentacao } from "@/components/FormularioMovimentacao";
import { ItemMovimentacao } from "@/components/ItemMovimentacao";
import { ModalConfirmacao } from "@/components/ModalConfirmacao";
import { Theme } from "@/constants/theme";
import { movimentacaoController } from "@/controllers/MovimentacaoController";
import type {
  DadosMovimentacao,
  Movimentacao,
  ResumoFinanceiro,
} from "@/models/Movimentacao";

const RESUMO_INICIAL: ResumoFinanceiro = {
  saldoAtual: 0,
  totalReceitas: 0,
  totalDespesas: 0,
  ultimasMovimentacoes: [],
};

export default function DashboardScreen() {
  const [resumo, setResumo] = useState<ResumoFinanceiro>(RESUMO_INICIAL);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [feedback, setFeedback] = useState<FeedbackMensagem | null>(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [movimentacaoEmEdicao, setMovimentacaoEmEdicao] =
    useState<Movimentacao | null>(null);
  const [erroFormulario, setErroFormulario] = useState<string | null>(null);
  const [movimentacaoParaExcluir, setMovimentacaoParaExcluir] =
    useState<Movimentacao | null>(null);

  const atualizarDashboard = useCallback(async () => {
    const lista = await movimentacaoController.listar();
    setTotalRegistros(lista.length);
    setResumo(movimentacaoController.calcularResumoLocal(lista));
  }, []);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function carregarAoAbrir() {
        try {
          const lista = await movimentacaoController.listar();
          if (!ativo) {
            return;
          }
          setTotalRegistros(lista.length);
          setResumo(movimentacaoController.calcularResumoLocal(lista));
        } catch (err) {
          if (!ativo) {
            return;
          }
          const texto =
            err instanceof Error
              ? err.message
              : "Não foi possível carregar os dados.";
          setFeedback({ tipo: "erro", texto });
        } finally {
          if (ativo) {
            setCarregando(false);
          }
        }
      }

      void carregarAoAbrir();

      return () => {
        ativo = false;
      };
    }, []),
  );

  useEffect(() => {
    if (!feedback) {
      return;
    }
    const timer = setTimeout(() => setFeedback(null), 4000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const abrirNovoCadastro = () => {
    setErroFormulario(null);
    setMovimentacaoEmEdicao(null);
    setModalAberto(true);
  };

  const abrirEdicao = (movimentacao: Movimentacao) => {
    setErroFormulario(null);
    setMovimentacaoEmEdicao(movimentacao);
    setModalAberto(true);
  };

  const fecharFormulario = () => {
    setErroFormulario(null);
    setModalAberto(false);
    setMovimentacaoEmEdicao(null);
  };

  const handleSalvar = async (dados: DadosMovimentacao) => {
    try {
      setSalvando(true);
      setErroFormulario(null);

      if (movimentacaoEmEdicao) {
        await movimentacaoController.editar(movimentacaoEmEdicao.id, dados);
        setFeedback({
          tipo: "sucesso",
          texto: "Movimentação atualizada com sucesso.",
        });
      } else {
        await movimentacaoController.cadastrar(dados);
        setFeedback({
          tipo: "sucesso",
          texto: "Movimentação cadastrada com sucesso.",
        });
      }

      await atualizarDashboard();
      fecharFormulario();
    } catch (err) {
      const texto =
        err instanceof Error ? err.message : "Erro ao salvar a movimentação.";
      setErroFormulario(texto);
    } finally {
      setSalvando(false);
    }
  };

  const handleConfirmarExclusao = async () => {
    if (!movimentacaoParaExcluir) {
      return;
    }

    try {
      setSalvando(true);
      await movimentacaoController.excluir(movimentacaoParaExcluir.id);
      await atualizarDashboard();
      setMovimentacaoParaExcluir(null);
      setFeedback({
        tipo: "sucesso",
        texto: "Movimentação excluída com sucesso.",
      });
    } catch (err) {
      const texto =
        err instanceof Error ? err.message : "Erro ao excluir movimentação.";
      setMovimentacaoParaExcluir(null);
      setFeedback({ tipo: "erro", texto });
    } finally {
      setSalvando(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.wrapper}>
          <View style={styles.cabecalho}>
            <View>
              <Text style={styles.saudacao}>Controle Pessoal</Text>
              <Text style={styles.titulo}>Personal Finance</Text>
            </View>

            <Botao
              titulo="Nova"
              icone="add"
              compacto
              onPress={abrirNovoCadastro}
            />
          </View>

          <BannerFeedback
            feedback={feedback}
            onFechar={() => setFeedback(null)}
          />

          <CardSaldo resumo={resumo} />

          <View style={styles.secaoLista}>
            <View style={styles.secaoCabecalho}>
              <Text style={styles.secaoTitulo}>Últimas movimentações</Text>

              {totalRegistros > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push("/movimentacoes")}
                  style={({ pressed }) => [
                    styles.linkVerTodas,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.textoVerTodas}>
                    Ver todas ({totalRegistros})
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={Theme.colors.primary}
                  />
                </Pressable>
              ) : null}
            </View>

            {carregando ? (
              <View style={styles.estadoCentral}>
                <ActivityIndicator size="large" color={Theme.colors.primary} />
                <Text style={styles.textoEstado}>Carregando dados...</Text>
              </View>
            ) : resumo.ultimasMovimentacoes.length === 0 ? (
              <View style={styles.estadoVazio}>
                <View style={styles.iconeVazio}>
                  <Ionicons
                    name="wallet-outline"
                    size={32}
                    color={Theme.colors.primary}
                  />
                </View>
                <Text style={styles.tituloVazio}>
                  Nenhuma movimentação ainda
                </Text>
                <Text style={styles.descricaoVazio}>
                  Comece cadastrando sua primeira receita ou despesa para
                  acompanhar seu saldo em tempo real.
                </Text>
                <Botao
                  titulo="Cadastrar primeira movimentação"
                  icone="add-circle-outline"
                  onPress={abrirNovoCadastro}
                  style={styles.botaoVazio}
                />
              </View>
            ) : (
              <View style={styles.listaItens}>
                {resumo.ultimasMovimentacoes.map((item) => (
                  <ItemMovimentacao
                    key={item.id}
                    movimentacao={item}
                    onEditar={abrirEdicao}
                    onExcluir={setMovimentacaoParaExcluir}
                  />
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <FormularioMovimentacao
        visivel={modalAberto}
        movimentacaoInicial={movimentacaoEmEdicao}
        salvando={salvando}
        erro={erroFormulario}
        obterCategoriasPorTipo={(tipo) =>
          movimentacaoController.obterCategoriasPorTipo(tipo)
        }
        onFechar={fecharFormulario}
        onSalvar={handleSalvar}
      />

      <ModalConfirmacao
        movimentacao={movimentacaoParaExcluir}
        carregando={salvando}
        onCancelar={() => setMovimentacaoParaExcluir(null)}
        onConfirmar={handleConfirmarExclusao}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  scrollContent: {
    paddingHorizontal: Theme.spacing.md,
    paddingTop: Theme.spacing.md,
    paddingBottom: Theme.spacing.xl,
  },
  wrapper: {
    width: "100%",
    maxWidth: Theme.maxContentWidth,
    alignSelf: "center",
    gap: Theme.spacing.lg,
  },
  cabecalho: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Theme.spacing.md,
  },
  saudacao: {
    fontSize: 13,
    fontWeight: "500",
    color: Theme.colors.textSecondary,
  },
  titulo: {
    fontSize: 26,
    fontWeight: "700",
    color: Theme.colors.text,
    marginTop: 2,
  },
  secaoLista: {
    gap: Theme.spacing.sm + 4,
  },
  secaoCabecalho: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Theme.spacing.sm,
  },
  secaoTitulo: {
    fontSize: 17,
    fontWeight: "700",
    color: Theme.colors.text,
  },
  linkVerTodas: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingVertical: 4,
  },
  pressed: {
    opacity: 0.7,
  },
  textoVerTodas: {
    fontSize: 13,
    fontWeight: "600",
    color: Theme.colors.primary,
  },
  listaItens: {
    gap: Theme.spacing.sm + 2,
  },
  estadoCentral: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Theme.spacing.xl,
    gap: Theme.spacing.sm,
  },
  textoEstado: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
  },
  estadoVazio: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.xl,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    padding: Theme.spacing.lg,
    alignItems: "center",
    gap: Theme.spacing.sm + 4,
  },
  iconeVazio: {
    width: 64,
    height: 64,
    borderRadius: Theme.radius.full,
    backgroundColor: Theme.colors.primaryBg,
    alignItems: "center",
    justifyContent: "center",
  },
  tituloVazio: {
    fontSize: 17,
    fontWeight: "700",
    color: Theme.colors.text,
    textAlign: "center",
  },
  descricaoVazio: {
    fontSize: 14,
    lineHeight: 20,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    maxWidth: 340,
  },
  botaoVazio: {
    marginTop: Theme.spacing.xs,
    width: "100%",
    maxWidth: 300,
  },
});
