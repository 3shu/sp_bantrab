import { IsNotEmpty, IsString, IsOptional, IsBoolean, IsInt} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';


// ============================================
// DTOs para Acción
// ============================================
export class CreateActionDto {
    @ApiProperty({ example: 1, description: 'ID del sistema al que pertenece la acción' })
    @IsInt()
    systemId: number;

    @ApiProperty({ example: 'ACT_001', description: 'Código único de la acción' })
    @IsString()
    @IsNotEmpty()
    code: string;

    @ApiProperty({ example: 'Consulta de Datos del Cliente', description: 'Nombre de la acción' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiPropertyOptional({ example: 'Acción para consultar datos básicos del cliente' })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional({ example: true })
    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}
export class UpdateActionDto {
    @ApiPropertyOptional()
    @IsInt()
    @IsOptional()
    systemId?: number;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    code?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional()
    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}
