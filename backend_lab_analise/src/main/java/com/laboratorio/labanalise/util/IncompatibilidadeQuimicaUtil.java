package com.laboratorio.labanalise.util;

import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

import com.laboratorio.labanalise.model.enums.TipoReagente;

/**
 * Heurística simplificada de incompatibilidade de armazenamento entre
 * categorias de reagentes (ácidos x bases, peróxidos x quase tudo, etc.).
 *
 * Isto NÃO é um substituto para uma ficha de compatibilidade química (FISPQ)
 * ou para avaliação de um profissional de química — é um alerta preventivo
 * de baixo custo, baseado apenas na categoria (TipoReagente) já cadastrada.
 * Antes de tratar como orientação de segurança definitiva, esta matriz deve
 * ser revisada pela coorientação de Química do projeto.
 */
public final class IncompatibilidadeQuimicaUtil {

    private static final Map<TipoReagente, Set<TipoReagente>> INCOMPATIBILIDADES = new EnumMap<>(TipoReagente.class);

    static {
        registrarParIncompativel(TipoReagente.ÁCIDO, TipoReagente.BASE);
        registrarParIncompativel(TipoReagente.ÁCIDO, TipoReagente.HIDRETO);
        registrarParIncompativel(TipoReagente.PERÓXIDO, TipoReagente.ÁCIDO);
        registrarParIncompativel(TipoReagente.PERÓXIDO, TipoReagente.BASE);
        registrarParIncompativel(TipoReagente.PERÓXIDO, TipoReagente.HIDRETO);
    }

    private IncompatibilidadeQuimicaUtil() {
    }

    private static void registrarParIncompativel(TipoReagente a, TipoReagente b) {
        INCOMPATIBILIDADES.computeIfAbsent(a, k -> EnumSet.noneOf(TipoReagente.class)).add(b);
        INCOMPATIBILIDADES.computeIfAbsent(b, k -> EnumSet.noneOf(TipoReagente.class)).add(a);
    }

    public static boolean saoIncompativeis(TipoReagente a, TipoReagente b) {
        if (a == null || b == null) {
            return false;
        }
        Set<TipoReagente> incompativeisComA = INCOMPATIBILIDADES.get(a);
        return incompativeisComA != null && incompativeisComA.contains(b);
    }
}
