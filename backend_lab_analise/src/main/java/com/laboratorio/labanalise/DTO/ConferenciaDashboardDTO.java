package com.laboratorio.labanalise.DTO;

import java.util.List;

public class ConferenciaDashboardDTO {

    private long totalConferencias;
    private long totalDivergencias;
    private double taxaAcuracia;
    private List<PerdaSobraReagenteDTO> perdasPorReagente;
    private List<PerdaSobraReagenteDTO> sobrasPorReagente;
    private List<MotivoContagemDTO> porMotivo;
    private List<ReagenteDivergenciaDTO> rankingDivergencias;
    private List<ConferenciaRecenteDTO> ultimasConferencias;
    private List<CoberturaReagenteDTO> coberturaConferencias;

    public long getTotalConferencias() {
        return totalConferencias;
    }

    public void setTotalConferencias(long totalConferencias) {
        this.totalConferencias = totalConferencias;
    }

    public long getTotalDivergencias() {
        return totalDivergencias;
    }

    public void setTotalDivergencias(long totalDivergencias) {
        this.totalDivergencias = totalDivergencias;
    }

    public double getTaxaAcuracia() {
        return taxaAcuracia;
    }

    public void setTaxaAcuracia(double taxaAcuracia) {
        this.taxaAcuracia = taxaAcuracia;
    }

    public List<PerdaSobraReagenteDTO> getPerdasPorReagente() {
        return perdasPorReagente;
    }

    public void setPerdasPorReagente(List<PerdaSobraReagenteDTO> perdasPorReagente) {
        this.perdasPorReagente = perdasPorReagente;
    }

    public List<PerdaSobraReagenteDTO> getSobrasPorReagente() {
        return sobrasPorReagente;
    }

    public void setSobrasPorReagente(List<PerdaSobraReagenteDTO> sobrasPorReagente) {
        this.sobrasPorReagente = sobrasPorReagente;
    }

    public List<MotivoContagemDTO> getPorMotivo() {
        return porMotivo;
    }

    public void setPorMotivo(List<MotivoContagemDTO> porMotivo) {
        this.porMotivo = porMotivo;
    }

    public List<ReagenteDivergenciaDTO> getRankingDivergencias() {
        return rankingDivergencias;
    }

    public void setRankingDivergencias(List<ReagenteDivergenciaDTO> rankingDivergencias) {
        this.rankingDivergencias = rankingDivergencias;
    }

    public List<ConferenciaRecenteDTO> getUltimasConferencias() {
        return ultimasConferencias;
    }

    public void setUltimasConferencias(List<ConferenciaRecenteDTO> ultimasConferencias) {
        this.ultimasConferencias = ultimasConferencias;
    }

    public List<CoberturaReagenteDTO> getCoberturaConferencias() {
        return coberturaConferencias;
    }

    public void setCoberturaConferencias(List<CoberturaReagenteDTO> coberturaConferencias) {
        this.coberturaConferencias = coberturaConferencias;
    }
}
