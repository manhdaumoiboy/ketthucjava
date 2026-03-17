package com.example.demo.service;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.demo.dto.StudentRegisterRequest;
import com.example.demo.dto.StudentUpdateRequest;
import com.example.demo.entity.Student;
import com.example.demo.repository.StudentRepository;

@Service
public class StudentService {

  private final StudentRepository studentRepository;
  private final PasswordEncoder passwordEncoder;

  public StudentService(StudentRepository studentRepository, PasswordEncoder passwordEncoder) {
    this.studentRepository = studentRepository;
    this.passwordEncoder = passwordEncoder;
  }

  public ResponseEntity<Map<String, Object>> findAll() {
    List<Map<String, Object>> data = studentRepository.findAll().stream()
        .map(this::toStudentResponse)
        .toList();
    return ok("Lay danh sach hoc vien thanh cong", data);
  }

  public ResponseEntity<Map<String, Object>> register(StudentRegisterRequest request) {
    String error = validateForRegister(request);
    if (error != null) {
      return error(HttpStatus.BAD_REQUEST, error);
    }

    String email = request.getEmail().trim().toLowerCase();
    if (studentRepository.findByEmail(email).isPresent()) {
      return error(HttpStatus.CONFLICT, "Email da ton tai");
    }

    LocalDate dob;
    try {
      dob = LocalDate.parse(request.getDob().trim());
    } catch (DateTimeParseException e) {
      return error(HttpStatus.BAD_REQUEST, "Ngay sinh khong hop le (yyyy-MM-dd)");
    }

    Student student = new Student();
    student.setName(request.getName().trim());
    student.setDob(dob);
    student.setEmail(email);
    student.setSex(Boolean.TRUE.equals(request.getSex()));
    student.setPhone(normalizePhone(request.getPhone()));
    student.setPassword(passwordEncoder.encode(request.getPassword()));
    student.setCreateAt(LocalDate.now());

    Student saved = studentRepository.save(student);
    return created("Tao hoc vien thanh cong", toStudentResponse(saved));
  }

  public ResponseEntity<Map<String, Object>> update(Integer id, StudentUpdateRequest request) {
    Optional<Student> optionalStudent = studentRepository.findById(id);
    if (optionalStudent.isEmpty()) {
      return error(HttpStatus.NOT_FOUND, "Khong tim thay hoc vien");
    }

    if (request == null) {
      return error(HttpStatus.BAD_REQUEST, "Du lieu cap nhat khong hop le");
    }

    Student student = optionalStudent.get();
    boolean hasChange = false;

    if (request.getName() != null) {
      String name = request.getName().trim();
      if (name.isEmpty()) {
        return error(HttpStatus.BAD_REQUEST, "Ten hoc vien khong duoc de trong");
      }
      student.setName(name);
      hasChange = true;
    }

    if (request.getSex() != null) {
      student.setSex(request.getSex());
      hasChange = true;
    }

    if (request.getPhone() != null) {
      student.setPhone(normalizePhone(request.getPhone()));
      hasChange = true;
    }

    if (!hasChange) {
      return error(HttpStatus.BAD_REQUEST, "Khong co du lieu cap nhat");
    }

    Student saved = studentRepository.save(student);
    return ok("Cap nhat hoc vien thanh cong", toStudentResponse(saved));
  }

  public ResponseEntity<Map<String, Object>> delete(Integer id) {
    Optional<Student> optionalStudent = studentRepository.findById(id);
    if (optionalStudent.isEmpty()) {
      return error(HttpStatus.NOT_FOUND, "Khong tim thay hoc vien");
    }

    studentRepository.delete(optionalStudent.get());
    return ok("Xoa hoc vien thanh cong", null);
  }

  private String validateForRegister(StudentRegisterRequest request) {
    if (request == null) {
      return "Du lieu tao hoc vien khong hop le";
    }

    if (request.getName() == null || request.getName().trim().isEmpty()) {
      return "Ten hoc vien khong duoc de trong";
    }

    if (request.getDob() == null || request.getDob().trim().isEmpty()) {
      return "Ngay sinh khong duoc de trong";
    }

    if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
      return "Email khong duoc de trong";
    }

    if (request.getPassword() == null || request.getPassword().length() < 6) {
      return "Mat khau phai tu 6 ky tu";
    }

    return null;
  }

  private String normalizePhone(String phone) {
    if (phone == null) {
      return null;
    }
    String value = phone.trim();
    return value.isEmpty() ? null : value;
  }

  private Map<String, Object> toStudentResponse(Student student) {
    Map<String, Object> item = new HashMap<>();
    item.put("id", student.getId());
    item.put("name", student.getName());
    item.put("dob", student.getDob());
    item.put("email", student.getEmail());
    item.put("sex", student.getSex());
    item.put("phone", student.getPhone());
    item.put("create_at", student.getCreateAt());
    return item;
  }

  private ResponseEntity<Map<String, Object>> ok(String message, Object data) {
    return build(HttpStatus.OK, message, data);
  }

  private ResponseEntity<Map<String, Object>> created(String message, Object data) {
    return build(HttpStatus.CREATED, message, data);
  }

  private ResponseEntity<Map<String, Object>> error(HttpStatus status, String message) {
    return build(status, message, null);
  }

  private ResponseEntity<Map<String, Object>> build(HttpStatus status, String message, Object data) {
    Map<String, Object> body = new HashMap<>();
    body.put("message", message);
    if (data != null) {
      body.put("data", data);
    }
    return ResponseEntity.status(status).body(body);
  }
}
