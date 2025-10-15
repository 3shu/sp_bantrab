import { IsNotEmpty, IsString, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// ============================================
// DTOs para Sistema
// ============================================

export class CreateSystemDto {
    @ApiProperty({ example: 'SYS_001', description: 'Código único del sistema' })
    @IsString()
    @IsNotEmpty()
    code: string;

    @ApiProperty({ example: 'Sistema de Créditos', description: 'Nombre del sistema' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiPropertyOptional({ example: 'Sistema para gestión de créditos y préstamos' })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional({ example: true })
    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}

export class UpdateSystemDto {
    @ApiPropertyOptional({ example: 'LOANS', description: 'Código único del sistema' })
    @IsString()
    @IsOptional()
    code?: string;

    @ApiPropertyOptional({ example: 'Sistema de Préstamos', description: 'Nombre del sistema' })
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional({ example: 'Sistema para gestión de préstamos', description: 'Descripción del sistema' })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional({ example: true, description: 'Estado del sistema' })
    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}
