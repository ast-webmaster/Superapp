import type { ModuleManifest } from '@/shared/types/module';

import { carReservationRoutes } from './navigation/routes';

export const carReservationManifest: ModuleManifest = {
  id: 'car-reservation',
  title: 'Car Reservation',
  description: 'Book an office car or a Grab Code, and follow the booking',
  route: carReservationRoutes.list,
  icon: 'truck',
  // The API answers 403 without one of these (the web pages ask for the same); hide the entry
  // instead of opening an error screen.
  permission: ['read_car_reservation', 'create_car_reservation', 'process_car_reservation'],
};
