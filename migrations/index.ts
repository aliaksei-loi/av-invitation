import * as migration_20261130_092912_initial from './20261130_092912_initial';

export const migrations = [
  {
    up: migration_20261130_092912_initial.up,
    down: migration_20261130_092912_initial.down,
    name: '20261130_092912_initial'
  },
];
