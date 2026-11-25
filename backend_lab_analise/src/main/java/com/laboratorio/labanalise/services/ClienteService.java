package com.laboratorio.labanalise.services;

import com.laboratorio.labanalise.exceptions.ClienteVinculadoException;
import com.laboratorio.labanalise.model.Cliente;
import com.laboratorio.labanalise.repositories.ClienteRepository;
import com.laboratorio.labanalise.repositories.ContratoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ClienteService {

    @Autowired
    public ClienteRepository repository;

    @Autowired
    private ContratoRepository contratoRepository;

    public Cliente salvar(Cliente cliente) {
        return repository.save(cliente);
    }

    public void remover(Long id) {
        Cliente cliente = repository.findById(id).orElse(null);
        if (cliente == null) {
            repository.deleteById(id);
            return;
        }

        long contratos = contratoRepository.countByClienteId(id);
        if (contratos > 0) {
            throw new ClienteVinculadoException(
                    "O cliente \"" + cliente.getNome() + "\" não pode ser excluído porque está vinculado a "
                            + contratos + " contrato(s).");
        }

        repository.deleteById(id);
    }

    public Cliente buscarPorId(Long id) {
        return repository.findById(id).orElse(null);
    }

    public List<Cliente> buscarTodos() {
        return repository.findAll();
    }
}
