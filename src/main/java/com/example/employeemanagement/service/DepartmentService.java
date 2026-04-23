package com.example.employeemanagement.service;

import com.example.employeemanagement.dto.DepartmentDTO;
import java.util.List;

public interface DepartmentService {
    DepartmentDTO createDepartment(DepartmentDTO departmentDTO);
    List<DepartmentDTO> getAllDepartments();
    void deleteDepartment(Long id);
}
