# Employee Management System REST API

A clean-architecture Spring Boot REST API for managing employees, with validation and structured error handling.

## Features
- Complete CRUD operations (Create, Read, Update, Delete)
- Retrieve employees by department
- Global Exception Handling using `@ControllerAdvice`
- Input Validation using Hibernate Validators (`@NotBlank`, `@Email`, etc.)
- Database integration via Spring Data JPA and MySQL

## Requirements
- Java 17+
- MySQL Server
- Maven

## Setup & Run

### 1. Database Setup
Ensure you have MySQL running locally.
Create an empty database named `employee_db`:
```sql
CREATE DATABASE employee_db;
```
*(By default, the application connects as `root` with password `root`. If your credentials differ, update them in `src/main/resources/application.properties` before starting).*

### 2. Run the Application
Open your terminal in the project root folder and run:
```bash
mvn spring-boot:run
```
The server will start at `http://localhost:8080`. Table creation happens automatically upon startup.

---

## Postman Testing Guide

### 1. Create a New Employee
- **URL**: `http://localhost:8080/api/employees`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Body** (Raw JSON):
```json
{
    "name": "Jane Doe",
    "email": "jane.doe@example.com",
    "department": "Engineering",
    "salary": 75000.0
}
```

### 2. Get All Employees
- **URL**: `http://localhost:8080/api/employees`
- **Method**: `GET`

### 3. Get Employee By ID
- **URL**: `http://localhost:8080/api/employees/1`
- **Method**: `GET`

### 4. Update Employee
- **URL**: `http://localhost:8080/api/employees/1`
- **Method**: `PUT`
- **Headers**: `Content-Type: application/json`
- **Body** (Raw JSON):
```json
{
    "name": "Jane Smith",
    "email": "jane.smith@example.com",
    "department": "Management",
    "salary": 85000.0
}
```

### 5. Get Employees By Department
- **URL**: `http://localhost:8080/api/employees/department/Engineering`
- **Method**: `GET`

### 6. Delete Employee
- **URL**: `http://localhost:8080/api/employees/1`
- **Method**: `DELETE`

## Architecture Details
This project cleanly splits responsibilities across distinct layers:
- **`Controller Layer`**: Manages HTTP requests, input validation, and passes data using REST principles via `@RestController`.
- **`Service Layer`**: Enforces business logic. Interacts with repositories and translates database models (`Employee`) into Data-Transfer-Objects `EmployeeDTO` to hide sensitive fields or simplify payloads.
- **`Repository Layer`**: Data access object logic managed through Spring Data JPA interfaces.
- **`Exception Layer`**: Custom and global exception handlers intercept and reliably format standard API properties (returning a structured 404 block formatting or 400).
