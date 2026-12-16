module.exports = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  roots: ["<rootDir>"],
  testMatch: [
    "<rootDir>/**/__tests__/**/*.(ts|tsx|js|jsx)",
    "<rootDir>/**/*.(test|spec).(ts|tsx|js|jsx)",
  ],
  transform: {
    "^.+\\.(ts|tsx)$": ["babel-jest", { configFile: "./babel.config.cjs" }],
  },
  moduleNameMapper: {
    "^@web/(.*)$": "<rootDir>/$1",
    "^@shared/(.*)$": "<rootDir>/../../packages/shared/$1",
    "^assets/(.*)$": "<rootDir>/../../packages/shared/assets/$1",
    "\\.module\\.css$": "identity-obj-proxy",
    "\\.(css|less|scss)$": "identity-obj-proxy",
    "\\.(svg|png|jpg|jpeg|gif|webp)$": "jest-transform-stub",
  },
};
