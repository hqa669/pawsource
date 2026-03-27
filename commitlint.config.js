module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [2, 'always', [
      'catalog',
      'order',
      'payment',
      'shipping',
      'user',
      'web',
      'admin',
      'supplier-portal',
      'types',
      'utils',
      'db',
      'ci',
      'docs',
    ]],
  },
};
