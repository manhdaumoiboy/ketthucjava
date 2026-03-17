package com.example.demo.service;

import java.util.Locale;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.demo.dto.LoginRequest;
import com.example.demo.dto.LoginResponse;
import com.example.demo.repository.StudentRepository;

@Service
public class AuthService {

  private final StudentRepository studentRepository;
  private final PasswordEncoder passwordEncoder;

  public AuthService(StudentRepository studentRepository, PasswordEncoder passwordEncoder) {
    this.studentRepository = studentRepository;
    this.passwordEncoder = passwordEncoder;
  }

  public LoginResponse login(LoginRequest request) {
    if (request == null || request.getUsername() == null || request.getPassword() == null) {
      return new LoginResponse(false, "Thiếu thông tin đăng nhập", null, null);
    }

    String role = request.getRole() == null ? "" : request.getRole().trim().toUpperCase(Locale.ROOT);

    if ("ADMIN".equals(role)) {
      if ("admin".equals(request.getUsername()) && "admin123456".equals(request.getPassword())) {
        return new LoginResponse(true, "Đăng nhập thành công", 1, "ADMIN");
      }
      return new LoginResponse(false, "Tài khoản hoặc mật khẩu không đúng", null, null);
    }

    if ("STUDENT".equals(role)) {
      return loginStudent(request.getUsername(), request.getPassword());
    }

    return new LoginResponse(false, "Role không hợp lệ", null, null);
  }

  private LoginResponse loginStudent(String username, String password) {
    return studentRepository.findByEmail(username)
        .map(student -> checkPassword(student.getPassword(), password, student.getId(), "STUDENT"))
        .orElseGet(() -> new LoginResponse(false, "Tài khoản hoặc mật khẩu không đúng", null, null));
  }

  private LoginResponse checkPassword(String hashed, String raw, Integer userId, String role) {
    if (passwordEncoder.matches(raw, hashed)) {
      return new LoginResponse(true, "Đăng nhập thành công", userId, role);
    }
    return new LoginResponse(false, "Tài khoản hoặc mật khẩu không đúng", null, null);
  }
}
