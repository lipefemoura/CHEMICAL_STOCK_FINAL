import React, { useState, useEffect } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    TextField, Button, Typography, Alert, CircularProgress,
    MenuItem, Select, InputLabel, FormControl, FormControlLabel, Switch, Box
} from '@mui/material';
import { registrarConferencia, getMotivosAjuste } from '../../services/reagenteService';
import { getFrascosPorReagente } from '../../services/frascoReagenteService';

export const MOTIVO_AJUSTE_LABELS = {
    EVAPORACAO: 'Evaporação',
    QUEBRA: 'Quebra',
    ERRO_PESAGEM_ANTERIOR: 'Erro de pesagem anterior',
    EXTRAVIO: 'Extravio',
    DERRAME: 'Derrame',
    FRASCO_ENCONTRADO: 'Frasco encontrado (não estava no sistema)',
    OUTRO: 'Outro',
};

const PERCENTUAIS_FRASCO_ABERTO = [
    { value: 100, label: 'Cheio (100%)' },
    { value: 75, label: '3/4 (75%)' },
    { value: 50, label: 'Metade (50%)' },
    { value: 25, label: '1/4 (25%)' },
    { value: 10, label: 'Quase vazio (~10%)' },
    { value: 0, label: 'Vazio (0%)' },
];

const MANTER = 'MANTER';

// Formata quantidade sem casas decimais falsas (1200 em vez de 1200.0),
// mas preserva 1 casa quando o valor realmente não é inteiro.
const formatQtd = (n) => {
    if (n === null || n === undefined || Number.isNaN(n)) return '—';
    return Number.isInteger(n) ? String(n) : n.toFixed(1);
};

// Diálogo de conferência de estoque. Em vez de pedir uma quantidade exata
// em mL/g (irreal — ninguém "conta" líquido a olho), pede o que dá pra
// contar com confiança (frascos ainda lacrados, incluindo qualquer extra
// encontrado) e uma estimativa visual pro frasco em uso — com a opção de
// não mexer nesse frasco quando a conferência não é sobre ele (por
// exemplo, quando o que motivou a conferência foi achar um frasco extra
// em outro lugar, sem relação com o frasco que já está aberto).
const ConferenciaEstoqueDialog = ({ open, onClose, reagente, onSuccess }) => {
    const [frascos, setFrascos] = useState([]);
    const [loadingFrascos, setLoadingFrascos] = useState(false);
    const [frascosLacrados, setFrascosLacrados] = useState('');
    const [percentualAberto, setPercentualAberto] = useState(MANTER);
    const [modoExato, setModoExato] = useState(false);
    const [quantidadeExata, setQuantidadeExata] = useState('');
    const [motivo, setMotivo] = useState('');
    const [observacao, setObservacao] = useState('');
    const [motivos, setMotivos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [erro, setErro] = useState('');
    const [resultado, setResultado] = useState(null);

    useEffect(() => {
        getMotivosAjuste().then(setMotivos).catch(() => setMotivos([]));
    }, []);

    useEffect(() => {
        if (open && reagente) {
            setErro('');
            setResultado(null);
            setModoExato(false);
            setQuantidadeExata('');
            setMotivo('');
            setObservacao('');
            setLoadingFrascos(true);
            getFrascosPorReagente(reagente.id)
                .then((lista) => {
                    const frascosCarregados = lista || [];
                    setFrascos(frascosCarregados);
                    const cheios = frascosCarregados.filter((f) => f.status === 'CHEIO').length;
                    setFrascosLacrados(String(cheios));
                    setPercentualAberto(MANTER);
                })
                .catch(() => setFrascos([]))
                .finally(() => setLoadingFrascos(false));
        }
    }, [open, reagente]);

    if (!reagente) return null;

    const frascosAbertos = frascos.filter((f) => f.status === 'EM_USO');
    const temFrascoAberto = frascosAbertos.length > 0;
    const capacidadeAbertos = frascosAbertos.reduce((soma, f) => soma + (f.capacidadeMaxima || 0), 0);
    const quantidadeAtualAbertos = frascosAbertos.reduce((soma, f) => soma + (f.quantidadeAtual || 0), 0);
    const capacidadePadrao = frascos.length > 0 ? frascos[0].capacidadeMaxima : null;
    const semDadosDeFrasco = !loadingFrascos && capacidadePadrao === null;

    const calcularQuantidadeContada = () => {
        if (modoExato || semDadosDeFrasco) {
            return quantidadeExata === '' ? null : Number(quantidadeExata);
        }
        const lacrados = frascosLacrados === '' ? 0 : Number(frascosLacrados);
        const quantidadeLacrados = lacrados * (capacidadePadrao || 0);
        const quantidadeAberto = !temFrascoAberto
            ? 0
            : percentualAberto === MANTER
                ? quantidadeAtualAbertos
                : percentualAberto !== '' ? (Number(percentualAberto) / 100) * capacidadeAbertos : 0;
        return quantidadeLacrados + quantidadeAberto;
    };

    const quantidadeContadaCalculada = calcularQuantidadeContada();

    // Registra como a contagem foi composta, para exibição posterior junto
    // ao resultado da conferência (em vez de mostrar só a diferença final).
    const gerarDetalheContagem = () => {
        if (modoExato) {
            return 'Medição direta informada pelo usuário.';
        }
        if (semDadosDeFrasco) {
            return 'Quantidade informada diretamente (nenhum frasco cadastrado no sistema).';
        }
        const lacrados = frascosLacrados === '' ? 0 : Number(frascosLacrados);
        let texto = `${lacrados} frasco(s) lacrado(s)`;
        if (capacidadePadrao) {
            texto += ` (${formatQtd(lacrados * capacidadePadrao)} ${unidade})`;
        }
        if (temFrascoAberto) {
            if (percentualAberto === MANTER || percentualAberto === '') {
                texto += `; frasco em uso mantido conforme o sistema (${formatQtd(quantidadeAtualAbertos)} ${unidade})`;
            } else {
                texto += `; frasco em uso estimado em ${percentualAberto}% da capacidade (${formatQtd((Number(percentualAberto) / 100) * capacidadeAbertos)} ${unidade})`;
            }
        }
        return texto + '.';
    };

    const handleConferir = async () => {
        if (quantidadeContadaCalculada === null || quantidadeContadaCalculada < 0) {
            setErro('Informe a contagem de frascos.');
            return;
        }

        setLoading(true);
        setErro('');
        try {
            const dados = {
                quantidadeContada: quantidadeContadaCalculada,
                motivo: motivo || null,
                observacao: observacao || null,
                detalheContagem: gerarDetalheContagem()
            };
            const resposta = await registrarConferencia(reagente.id, dados);
            setResultado(resposta);
            if (!resposta.divergente && onSuccess) {
                onSuccess();
            }
        } catch (error) {
            setErro(error?.mensagem || error?.message || 'Erro ao registrar conferência.');
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmarAjuste = async () => {
        if (onSuccess) onSuccess();
        onClose();
    };

    const unidade = reagente.unidade || '';

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
            <DialogTitle>Conferência de Estoque — {reagente.nome}</DialogTitle>
            <DialogContent>
                {!resultado && (
                    <>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                            O sistema tem registrado <strong>{formatQtd(reagente.quantidade)} {unidade}</strong> deste
                            reagente.
                        </Typography>

                        {loadingFrascos ? (
                            <Box display="flex" justifyContent="center" p={2}>
                                <CircularProgress size={24} sx={{ color: '#4CAF50' }} />
                            </Box>
                        ) : semDadosDeFrasco ? (
                            <TextField
                                fullWidth
                                autoFocus
                                type="number"
                                label={`Quantidade contada (${unidade})`}
                                value={quantidadeExata}
                                onChange={(e) => setQuantidadeExata(e.target.value)}
                                margin="normal"
                            />
                        ) : modoExato ? (
                            <TextField
                                fullWidth
                                autoFocus
                                type="number"
                                label={`Quantidade medida (${unidade})`}
                                helperText="Use quando houver medição exata (ex: pesagem em balança)."
                                value={quantidadeExata}
                                onChange={(e) => setQuantidadeExata(e.target.value)}
                                margin="normal"
                            />
                        ) : (
                            <>
                                <TextField
                                    fullWidth
                                    autoFocus
                                    type="number"
                                    label="Frascos lacrados encontrados (ainda fechados)"
                                    helperText="Encontrou algum frasco extra, que o sistema nem sabia que existia? Conte ele aqui também."
                                    value={frascosLacrados}
                                    onChange={(e) => setFrascosLacrados(e.target.value)}
                                    margin="normal"
                                />
                                {temFrascoAberto && (
                                    <FormControl fullWidth margin="normal">
                                        <InputLabel>Quanto resta no frasco em uso?</InputLabel>
                                        <Select
                                            value={percentualAberto}
                                            label="Quanto resta no frasco em uso?"
                                            onChange={(e) => setPercentualAberto(e.target.value)}
                                        >
                                            <MenuItem value={MANTER}>
                                                <em>Não sei / não é isso que estou conferindo agora</em>
                                            </MenuItem>
                                            {PERCENTUAIS_FRASCO_ABERTO.map((p) => (
                                                <MenuItem key={p.value} value={p.value}>{p.label}</MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                )}
                                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                                    ≈ {formatQtd(quantidadeContadaCalculada)} {unidade} no total
                                </Typography>
                            </>
                        )}

                        {!semDadosDeFrasco && (
                            <FormControlLabel
                                control={<Switch checked={modoExato} onChange={(e) => setModoExato(e.target.checked)} size="small" />}
                                label="Tenho uma medição exata (ex: pesei em balança)"
                                sx={{ mt: 1 }}
                            />
                        )}

                        <FormControl fullWidth margin="normal">
                            <InputLabel>Motivo (se houver divergência)</InputLabel>
                            <Select
                                value={motivo}
                                label="Motivo (se houver divergência)"
                                onChange={(e) => setMotivo(e.target.value)}
                            >
                                <MenuItem value="">
                                    <em>Sem divergência esperada</em>
                                </MenuItem>
                                {motivos.map((m) => (
                                    <MenuItem key={m} value={m}>
                                        {MOTIVO_AJUSTE_LABELS[m] || m}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <TextField
                            fullWidth
                            label={motivo === 'OUTRO' ? 'Observação (obrigatória para "Outro")' : 'Observação (opcional)'}
                            value={observacao}
                            onChange={(e) => setObservacao(e.target.value)}
                            margin="normal"
                            multiline
                            rows={2}
                        />
                        {erro && <Alert severity="error" sx={{ mt: 1 }}>{erro}</Alert>}
                    </>
                )}

                {resultado && !resultado.divergente && (
                    <Alert severity="success">
                        Sem divergência — a quantidade registrada no sistema ({formatQtd(resultado.quantidadeSistema)} {unidade})
                        corresponde à contagem física realizada.
                    </Alert>
                )}

                {resultado && resultado.divergente && resultado.diferenca > 0 && (
                    <Alert severity="warning">
                        Você encontrou {formatQtd(resultado.diferenca)} {unidade} a mais do que o sistema esperava
                        (tinha {formatQtd(resultado.quantidadeSistema)}, você contou {formatQtd(resultado.quantidadeContada)} {unidade}).
                        Isso foi somado ao estoque como um frasco novo, com o motivo que você informou.
                    </Alert>
                )}

                {resultado && resultado.divergente && resultado.diferenca < 0 && (
                    <Alert severity="warning">
                        Faltaram {formatQtd(Math.abs(resultado.diferenca))} {unidade} em relação ao que o sistema
                        esperava (tinha {formatQtd(resultado.quantidadeSistema)}, você contou {formatQtd(resultado.quantidadeContada)} {unidade}).
                        Isso foi descontado do estoque, com o motivo que você informou.
                    </Alert>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Fechar</Button>
                {!resultado ? (
                    <Button
                        variant="contained"
                        onClick={handleConferir}
                        disabled={loading || loadingFrascos}
                        startIcon={loading ? <CircularProgress size={16} /> : null}
                    >
                        Conferir
                    </Button>
                ) : (
                    <Button variant="contained" onClick={handleConfirmarAjuste}>
                        OK
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
};

export default ConferenciaEstoqueDialog;
