package com.example.shape_designer.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ShapeRequest {
    private String name;
    private String type;
    private String dimensionData;
}
