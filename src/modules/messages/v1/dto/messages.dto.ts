import { IsNotEmpty, IsString, IsOptional, IsBoolean, IsInt, IsEnum} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MessageType } from '@common/entities/message.entity';
// ============================================
// DTOs para Mensajes
// =============================================
export class CreateMessageDto {
    @ApiProperty({ example: 'MSG_001', description: 'Código único del mensaje' })
    @IsString()
    @IsNotEmpty()
    code: string;
    
    @ApiProperty({ example: 'Título del mensaje', description: 'Título del mensaje' })
    @IsString()
    @IsNotEmpty()
    title: string;

    @ApiProperty({ example: 'Cliente con morosidad', description: 'Contenido del mensaje' })
    @IsString()
    @IsNotEmpty()
    content: string;

    @ApiProperty({ example: MessageType.INFO, description: 'Tipo de mensaje' })
    @IsString()
    @IsEnum(MessageType)
    message_type: MessageType;

    @ApiProperty({ example: 3, description: 'Nivel de severidad (1-5)' })
    @IsInt()
    @IsNotEmpty()
    severity: number;

    @ApiPropertyOptional({ example: true })
    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}
export class UpdateMessageDto {
    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    code?: string;

    @ApiProperty({ example: 'Título del mensaje', description: 'Título del mensaje' })
    @IsString()
    @IsNotEmpty()
    title: string;

    @ApiProperty({ example: 'Cliente con morosidad', description: 'Contenido del mensaje' })
    @IsString()
    @IsNotEmpty()
    content: string;

    @ApiProperty({ example: MessageType.INFO, description: 'Tipo de mensaje' })
    @IsString()
    @IsEnum(MessageType)
    message_type: MessageType;

    @ApiProperty({ example: 3, description: 'Nivel de severidad (1-5)' })
    @IsInt()
    @IsNotEmpty()
    severity: number;

    @ApiPropertyOptional()
    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}
