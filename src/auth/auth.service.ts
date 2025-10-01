import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/users/user.entity';
import { Repository } from 'typeorm';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { compare, hash } from 'bcrypt';
import { jwtConstants } from './jwt.constants';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {

    constructor(
        @InjectRepository(User) private usersRepository: Repository<User>,
        private jwtService: JwtService
    ) { }

    async register(user: RegisterAuthDto) {
        const { email, phone, password, name, lastname } = user;

        try {
            // Validar que no existan espacios en blanco innecesarios
            const trimmedEmail = email.trim().toLowerCase();
            const trimmedPhone = phone.trim();
            const trimmedName = name.trim();
            const trimmedLastname = lastname.trim();

            // Verificar email duplicado
            const emailExist = await this.usersRepository.findOneBy({ email: trimmedEmail });
            if (emailExist) {
                throw new HttpException('El email ya está registrado', HttpStatus.CONFLICT);
            }

            // Verificar teléfono duplicado
            const phoneExist = await this.usersRepository.findOneBy({ phone: trimmedPhone });
            if (phoneExist) {
                throw new HttpException('El teléfono ya está registrado', HttpStatus.CONFLICT);
            }

            // Encriptar contraseña
            const hashedPassword = await hash(password, 12);

            // Crear usuario con datos limpios
            const newUser = this.usersRepository.create({
                ...user,
                email: trimmedEmail,
                phone: trimmedPhone,
                name: trimmedName,
                lastname: trimmedLastname,
                password: hashedPassword
            });

            const savedUser = await this.usersRepository.save(newUser);
            
            // Remover password de la respuesta
            const { password: _, ...userWithoutPassword } = savedUser;
            return {
                message: 'Usuario registrado exitosamente',
                user: userWithoutPassword
            };

        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException('Error interno del servidor', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    async login(loginData: LoginAuthDto) {
        const { email, password } = loginData;

        try {
            const trimmedEmail = email.trim().toLowerCase();

            // Buscar usuario por email
            const userFound = await this.usersRepository.findOneBy({ email: trimmedEmail });
            if (!userFound) {
                throw new HttpException('Credenciales incorrectas', HttpStatus.UNAUTHORIZED);
            }

            // Verificar contraseña
            const isPasswordValid = await compare(password, userFound.password);
            if (!isPasswordValid) {
                throw new HttpException('Credenciales incorrectas', HttpStatus.UNAUTHORIZED);
            }

            // Crear payload del JWT
            const payload = { 
                id: userFound.id, 
                name: userFound.name, 
                email: userFound.email 
            };
            const token = await this.jwtService.signAsync(payload);

            // Remover password de la respuesta
            const { password: _, ...userWithoutPassword } = userFound;

            return {
                message: 'Login exitoso',
                user: userWithoutPassword,
                access_token: token
            };

        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException('Error interno del servidor', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}