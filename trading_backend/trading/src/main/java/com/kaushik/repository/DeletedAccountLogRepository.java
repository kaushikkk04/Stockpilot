package com.kaushik.repository;

import com.kaushik.model.DeletedAccountLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DeletedAccountLogRepository extends JpaRepository<DeletedAccountLog, Long> {
}