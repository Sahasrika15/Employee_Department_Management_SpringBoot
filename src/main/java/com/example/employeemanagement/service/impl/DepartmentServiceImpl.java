package com.example.employeemanagement.service.impl;

import com.example.employeemanagement.dto.DepartmentDTO;
import com.example.employeemanagement.exception.BadRequestException;
import com.example.employeemanagement.exception.DuplicateResourceException;
import com.example.employeemanagement.exception.ResourceNotFoundException;
import com.example.employeemanagement.model.Department;
import com.example.employeemanagement.repository.DepartmentRepository;
import com.example.employeemanagement.service.DepartmentService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentServiceImpl(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    @Override
    public DepartmentDTO createDepartment(DepartmentDTO dto) {
        if (departmentRepository.findByName(dto.getName()).isPresent()) {
            throw new DuplicateResourceException("Department with name '" + dto.getName() + "' already exists.");
        }
        Department dept = new Department(dto.getName());
        Department saved = departmentRepository.save(dept);
        return new DepartmentDTO(saved.getId(), saved.getName());
    }

    @Override
    public List<DepartmentDTO> getAllDepartments() {
        return departmentRepository.findAll().stream()
                .map(d -> new DepartmentDTO(d.getId(), d.getName()))
                .collect(Collectors.toList());
    }

    @Override
    public void deleteDepartment(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));

        if (dept.getEmployees() != null && !dept.getEmployees().isEmpty()) {
            throw new BadRequestException("Cannot delete department because it still has employees assigned to it.");
        }
        
        departmentRepository.delete(dept);
    }
}
