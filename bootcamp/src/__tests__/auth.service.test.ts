import bcrypt from 'bcrypt';
import * as authService from '../services/auth.service';
import * as usersRepo from '../repositories/users.repository';
import * as jwtUtil from '../utils/jwt';
import { IUser } from '../models/user.model';

jest.mock('../repositories/users.repository');
jest.mock('bcrypt');
jest.mock('../utils/jwt');

describe('AuthService — Unit Tests', () => {
  const mockUser = {
    _id: '6732f91a92e10a24b1234567',
    email: 'test@cooperativa.com',
    password: '$2b$10$hashedpassword',
    name: 'Usuario Prueba',
    role: 'user',
    refreshToken: '$2b$10$hashedrefresh',
  } as unknown as IUser;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('register()', () => {
    it('debe registrar un usuario correctamente con contraseña hasheada', async () => {
      (usersRepo.findByEmail as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('$2b$10$hashedpassword');
      (usersRepo.create as jest.Mock).mockResolvedValue(mockUser);

      const result = await authService.register({
        name: 'Usuario Prueba',
        email: 'test@cooperativa.com',
        password: 'Password123!',
        role: 'user',
      });

      expect(usersRepo.findByEmail).toHaveBeenCalledWith('test@cooperativa.com');
      expect(bcrypt.hash).toHaveBeenCalledWith('Password123!', 10);
      expect(usersRepo.create).toHaveBeenCalledWith({
        name: 'Usuario Prueba',
        email: 'test@cooperativa.com',
        password: '$2b$10$hashedpassword',
        role: 'user',
      });
      expect(result).toEqual(mockUser);
    });

    it('debe lanzar AppError(409) si el email ya existe', async () => {
      (usersRepo.findByEmail as jest.Mock).mockResolvedValue(mockUser);

      await expect(
        authService.register({
          name: 'Usuario Prueba',
          email: 'test@cooperativa.com',
          password: 'Password123!',
          role: 'user',
        })
      ).rejects.toMatchObject({
        statusCode: 409,
        message: 'El email ya está registrado',
      });
    });
  });

  describe('login()', () => {
    it('debe autenticar y retornar tokens con cookies válidas', async () => {
      (usersRepo.findByEmailWithPassword as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwtUtil.signAccessToken as jest.Mock).mockReturnValue('mock_access_token');
      (jwtUtil.signRefreshToken as jest.Mock).mockReturnValue('mock_refresh_token');
      (bcrypt.hash as jest.Mock).mockResolvedValue('mock_hashed_refresh');
      (usersRepo.updateRefreshToken as jest.Mock).mockResolvedValue(undefined);

      const result = await authService.login({
        email: 'test@cooperativa.com',
        password: 'Password123!',
      });

      expect(result.accessToken).toBe('mock_access_token');
      expect(result.refreshToken).toBe('mock_refresh_token');
      expect(usersRepo.updateRefreshToken).toHaveBeenCalledWith(
        mockUser._id.toString(),
        'mock_hashed_refresh'
      );
    });

    it('debe lanzar AppError(401) si el usuario no existe', async () => {
      (usersRepo.findByEmailWithPassword as jest.Mock).mockResolvedValue(null);

      await expect(
        authService.login({
          email: 'inexistente@cooperativa.com',
          password: 'Password123!',
        })
      ).rejects.toMatchObject({
        statusCode: 401,
        message: 'Credenciales inválidas',
      });
    });

    it('debe lanzar AppError(401) si la contraseña es incorrecta', async () => {
      (usersRepo.findByEmailWithPassword as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        authService.login({
          email: 'test@cooperativa.com',
          password: 'WrongPassword!',
        })
      ).rejects.toMatchObject({
        statusCode: 401,
        message: 'Credenciales inválidas',
      });
    });
  });

  describe('refresh()', () => {
    it('debe rotar tokens correctamente con un refresh token válido', async () => {
      (jwtUtil.verifyRefreshToken as jest.Mock).mockReturnValue({ sub: '6732f91a92e10a24b1234567' });
      (usersRepo.findByIdWithTokens as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwtUtil.signAccessToken as jest.Mock).mockReturnValue('new_access_token');
      (jwtUtil.signRefreshToken as jest.Mock).mockReturnValue('new_refresh_token');
      (bcrypt.hash as jest.Mock).mockResolvedValue('new_hashed_refresh');
      (usersRepo.updateRefreshToken as jest.Mock).mockResolvedValue(undefined);

      const result = await authService.refresh('incoming_valid_token');

      expect(result.accessToken).toBe('new_access_token');
      expect(result.refreshToken).toBe('new_refresh_token');
      expect(usersRepo.updateRefreshToken).toHaveBeenCalledWith(
        '6732f91a92e10a24b1234567',
        'new_hashed_refresh'
      );
    });

    it('debe lanzar AppError(401) si el token es inválido o expiró', async () => {
      (jwtUtil.verifyRefreshToken as jest.Mock).mockImplementation(() => {
        throw new Error('jwt expired');
      });

      await expect(authService.refresh('expired_token')).rejects.toMatchObject({
        statusCode: 401,
        message: 'Refresh token inválido o expirado',
      });
    });

    it('debe lanzar AppError(401) si el refresh token no coincide con el hash en base de datos', async () => {
      (jwtUtil.verifyRefreshToken as jest.Mock).mockReturnValue({ sub: '6732f91a92e10a24b1234567' });
      (usersRepo.findByIdWithTokens as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(authService.refresh('mismatched_token')).rejects.toMatchObject({
        statusCode: 401,
        message: 'Refresh token no coincide',
      });
    });
  });

  describe('logout()', () => {
    it('debe invalidar el refresh token del usuario en la base de datos', async () => {
      (usersRepo.updateRefreshToken as jest.Mock).mockResolvedValue(undefined);

      await authService.logout('6732f91a92e10a24b1234567');

      expect(usersRepo.updateRefreshToken).toHaveBeenCalledWith(
        '6732f91a92e10a24b1234567',
        undefined
      );
    });
  });

  describe('getMe()', () => {
    it('debe retornar el usuario cuando existe', async () => {
      (usersRepo.findById as jest.Mock).mockResolvedValue(mockUser);

      const result = await authService.getMe('6732f91a92e10a24b1234567');

      expect(result).toEqual(mockUser);
    });

    it('debe lanzar AppError(404) si el usuario no existe', async () => {
      (usersRepo.findById as jest.Mock).mockResolvedValue(null);

      await expect(authService.getMe('nonexistent_id')).rejects.toMatchObject({
        statusCode: 404,
        message: 'Usuario no encontrado',
      });
    });
  });
});
