// models/AnalitoModel.js
export default class Analito {
  constructor(classificacao, tipoAnalito, subtipos = []) {
    this.classificacao = classificacao;
    this.tipoAnalito = tipoAnalito;
    this.subtipos = subtipos;
  }
}
