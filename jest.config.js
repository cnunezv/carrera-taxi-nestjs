/** Pruebas unitarias: dominio y casos de uso. */
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: { '^.+\\.ts$': 'ts-jest' },
  testEnvironment: 'node',
  coverageDirectory: '../coverage',
  collectCoverageFrom: ['domain/**/*.ts', 'application/**/*.ts'],
};
