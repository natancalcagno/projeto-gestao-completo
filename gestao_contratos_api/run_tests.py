import unittest
import sys

if __name__ == '__main__':
    # Descobrir e executar todos os testes
    test_suite = unittest.defaultTestLoader.discover('tests')
    test_runner = unittest.TextTestRunner(verbosity=2)
    result = test_runner.run(test_suite)
    
    # Sair com código de erro se algum teste falhar
    sys.exit(not result.wasSuccessful())