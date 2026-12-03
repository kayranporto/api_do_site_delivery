export default {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/tests/jest/**/*.test.js'],
  transform: {},
  collectCoverage: true,
  collectCoverageFrom: ['src/domain/**/*.js'],
  coveragePathIgnorePatterns: ['/ports/'],
  coverageDirectory: '<rootDir>/coverage',
  coverageReporters: ['text', 'text-summary'],
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 70,
      functions: 85,
      lines: 80
    }
  }
};
