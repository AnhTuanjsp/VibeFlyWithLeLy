"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const prisma_service_1 = require("./prisma.service");
const seed_service_1 = require("./seed.service");
const flights_controller_1 = require("./flights.controller");
const bookings_controller_1 = require("./bookings.controller");
const auth_controller_1 = require("./auth.controller");
const admin_controller_1 = require("./admin.controller");
const support_controller_1 = require("./support.controller");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [],
        controllers: [
            app_controller_1.AppController,
            flights_controller_1.FlightsController,
            bookings_controller_1.BookingsController,
            auth_controller_1.AuthController,
            admin_controller_1.AdminController,
            support_controller_1.SupportController,
        ],
        providers: [app_service_1.AppService, prisma_service_1.PrismaService, seed_service_1.SeedService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map