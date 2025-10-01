import { Body, Controller, Post, Get, Put, Param, ParseIntPipe } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
// Aquí creamos las rutas
@Controller('users')
export class UsersController {
  constructor(private UsersService: UsersService) {}

  // Principios de una ApiRest hay 4 tipos de petición
  // Get -> Obtener
  // Post -> Crear
  // Put Patch -> Actualizar
  // Delete -> Borrar

  @Post() // http://localhost:3000/users -> Post
  create(@Body() user: CreateUserDto) {
    return this.UsersService.create(user);
  }

  @Get()//http://localhost:3000/users........->Get
  findAll(){//sin parametro
    return this.UsersService.findAll();
  }

  @Get(':id')//http://localhost:3000/users/1...2...3........->Get
  findById(@Param('id', ParseIntPipe) id: number){
    return this.UsersService.findAll_id(id);
  }
// @UseGuards(JwtAuthGuard)//estamos protegiendo la ruta
@Put(':id')//http://localhost:3000/users/1...8                    ->Post
update (@Param('id',ParseIntPipe) id:number ,@Body() user:UpdateUserDto ){
    return this.UsersService.update(id, user);
}

}