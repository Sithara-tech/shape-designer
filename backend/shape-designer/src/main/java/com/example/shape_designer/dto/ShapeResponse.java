package com.example.shape_designer.dto;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShapeResponse {
    private Long id;
    private String name;
    private String type;
    private String dimensionData;
    private LocalDateTime createdAt;
}
