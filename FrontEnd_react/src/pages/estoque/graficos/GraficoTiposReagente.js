import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getQuantidadePorTipo } from '../../../services/reagenteService';

const GraficoTiposReagente = () => {
    const [dados, setDados] = useState([]);

    const fetchReagentesPorTipo = async () => {
        try {
            const data = await getQuantidadePorTipo();

            const dadosFormatados = Object.entries(data).map(([tipo, quantidade]) => ({
                tipo,
                quantidade
            }));

            setDados(dadosFormatados);
        } catch (error) {
            console.error('Erro ao buscar quantidade por tipo:', error);
        }
    };

    useEffect(() => {
        fetchReagentesPorTipo();
    }, []);

    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dados}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="tipo" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="quantidade" fill="#1976d2" />
            </BarChart>
        </ResponsiveContainer>
    );
};

export default GraficoTiposReagente;
