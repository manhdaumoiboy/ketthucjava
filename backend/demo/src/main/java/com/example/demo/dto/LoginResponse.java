package com.example.demo.dto;

public class LoginResponse {
  private boolean success;
  private String message;
  private Integer userId;
  private String role;

  public LoginResponse() {
  }

  public LoginResponse(boolean success, String message, Integer userId, String role) {
    this.success = success;
    this.message = message;
    this.userId = userId;
    this.role = role;
  }

  public boolean isSuccess() {
    return success;
  }

  public void setSuccess(boolean success) {
    this.success = success;
  }

  public String getMessage() {
    return message;
  }

  public void setMessage(String message) {
    this.message = message;
  }

  public Integer getUserId() {
    return userId;
  }

  public void setUserId(Integer userId) {
    this.userId = userId;
  }

  public String getRole() {
    return role;
  }

  public void setRole(String role) {
    this.role = role;
  }
}
