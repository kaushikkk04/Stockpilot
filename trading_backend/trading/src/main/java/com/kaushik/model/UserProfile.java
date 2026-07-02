package com.kaushik.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
public class UserProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

    private String dateOfBirth;

    private String country;

    private String address;

    private String city;

    private String postcode;

    private String mobile;

    private String gender;

    private String panNumber;

}
