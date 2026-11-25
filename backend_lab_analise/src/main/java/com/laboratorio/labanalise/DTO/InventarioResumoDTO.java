package com.laboratorio.labanalise.DTO;

public class InventarioResumoDTO {

    private long totalReagentes;
    private long reagentesVencidos;
    private long reagentesProximosVencimento;
    private long reagentesControlados;

    public InventarioResumoDTO() {}

    public long getTotalReagentes() { return totalReagentes; }
    public void setTotalReagentes(long totalReagentes) { this.totalReagentes = totalReagentes; }

    public long getReagentesVencidos() { return reagentesVencidos; }
    public void setReagentesVencidos(long reagentesVencidos) { this.reagentesVencidos = reagentesVencidos; }

    public long getReagentesProximosVencimento() { return reagentesProximosVencimento; }
    public void setReagentesProximosVencimento(long reagentesProximosVencimento) { this.reagentesProximosVencimento = reagentesProximosVencimento; }

    public long getReagentesControlados() { return reagentesControlados; }
    public void setReagentesControlados(long reagentesControlados) { this.reagentesControlados = reagentesControlados; }

    private long reagentesEstoqueBaixo;

    public long getReagentesEstoqueBaixo() { return reagentesEstoqueBaixo; }
    public void setReagentesEstoqueBaixo(long reagentesEstoqueBaixo) { this.reagentesEstoqueBaixo = reagentesEstoqueBaixo; }

    // Equipamentos
    private long totalEquipamentos;
    private long equipamentosAtivos;
    private long equipamentosEmManutencao;
    private long equipamentosInativos;

    public long getTotalEquipamentos() { return totalEquipamentos; }
    public void setTotalEquipamentos(long totalEquipamentos) { this.totalEquipamentos = totalEquipamentos; }

    public long getEquipamentosAtivos() { return equipamentosAtivos; }
    public void setEquipamentosAtivos(long equipamentosAtivos) { this.equipamentosAtivos = equipamentosAtivos; }

    public long getEquipamentosEmManutencao() { return equipamentosEmManutencao; }
    public void setEquipamentosEmManutencao(long equipamentosEmManutencao) { this.equipamentosEmManutencao = equipamentosEmManutencao; }

    public long getEquipamentosInativos() { return equipamentosInativos; }
    public void setEquipamentosInativos(long equipamentosInativos) { this.equipamentosInativos = equipamentosInativos; }

    // Movimentações
    private long movimentacoesHoje;
    private long movimentacoes7Dias;
    private long movimentacoes30Dias;

    public long getMovimentacoesHoje() { return movimentacoesHoje; }
    public void setMovimentacoesHoje(long movimentacoesHoje) { this.movimentacoesHoje = movimentacoesHoje; }

    public long getMovimentacoes7Dias() { return movimentacoes7Dias; }
    public void setMovimentacoes7Dias(long movimentacoes7Dias) { this.movimentacoes7Dias = movimentacoes7Dias; }

    public long getMovimentacoes30Dias() { return movimentacoes30Dias; }
    public void setMovimentacoes30Dias(long movimentacoes30Dias) { this.movimentacoes30Dias = movimentacoes30Dias; }
}