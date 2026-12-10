"""Preparación #54: smoke de interfaz; no registra resultados en Qase."""
import os
import unittest
from urllib.parse import urlparse

from selenium import webdriver
from selenium.common.exceptions import TimeoutException
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


BASE_URL = os.environ.get("QA_BASE_URL", "http://127.0.0.1:5173").rstrip("/")


class SmokeHuertos(unittest.TestCase):
    def setUp(self):
        options = webdriver.ChromeOptions()
        if os.environ.get("QA_HEADLESS", "1") != "0":
            options.add_argument("--headless=new")
        options.add_argument("--window-size=1366,900")
        options.add_argument("--disable-dev-shm-usage")
        if hasattr(os, "geteuid") and os.geteuid() == 0:
            options.add_argument("--no-sandbox")
        if os.environ.get("CHROME_BINARY"):
            options.binary_location = os.environ["CHROME_BINARY"]
        driver_path = os.environ.get("CHROMEDRIVER_PATH")
        service = Service(executable_path=driver_path) if driver_path else Service()
        self.driver = webdriver.Chrome(options=options, service=service)
        self.addCleanup(self.driver.quit)
        self.wait = WebDriverWait(self.driver, 15)
        self.driver.set_page_load_timeout(30)

    def login_page(self):
        self.driver.get(BASE_URL + "/")
        self.wait.until(EC.visibility_of_element_located((By.ID, "usuario")))

    def test_R001_formulario_login(self):
        """QA-R001: campos y botón de acceso disponibles."""
        self.login_page()
        self.assertTrue(self.driver.find_element(By.ID, "contrasena").is_displayed())
        self.assertTrue(self.driver.find_element(By.CSS_SELECTOR, "button[type=submit]").is_enabled())
        self.assertEqual(self.driver.find_element(By.ID, "contrasena").get_attribute("type"), "password")

    def test_R002_mostrar_y_ocultar_contrasena(self):
        """QA-R002: alternar visibilidad conserva el valor escrito."""
        self.login_page()
        password = self.driver.find_element(By.ID, "contrasena")
        password.send_keys("dato-ficticio-ui")
        self.driver.find_element(By.CSS_SELECTOR, '[aria-label="Mostrar contraseña"]').click()
        self.assertEqual(password.get_attribute("type"), "text")
        self.assertEqual(password.get_attribute("value"), "dato-ficticio-ui")
        self.driver.find_element(By.CSS_SELECTOR, '[aria-label="Ocultar contraseña"]').click()
        self.assertEqual(password.get_attribute("type"), "password")
        self.assertEqual(password.get_attribute("value"), "dato-ficticio-ui")

    def test_R003_registro_vacio(self):
        """QA-R003: formulario vacío señala campos y no confirma un registro."""
        self.driver.get(BASE_URL + "/registro")
        self.wait.until(EC.element_to_be_clickable((By.CSS_SELECTOR, "button[type=submit]"))).click()
        self.wait.until(EC.visibility_of_element_located((By.ID, "registro-nombre-error")))
        for field in ["fechaNacimiento", "registro-nombre", "registro-apellido", "registro-usuario", "registro-contrasena", "registro-confirmar", "descripcion-usuario"]:
            self.assertEqual(self.driver.find_element(By.ID, field).get_attribute("aria-invalid"), "true", field)
        self.assertEqual(len(self.driver.find_elements(By.CSS_SELECTOR, '[role="dialog"]')), 0)
        self.assertEqual(urlparse(self.driver.current_url).path, "/registro")

    @unittest.skipUnless(os.environ.get("QA_USER") and os.environ.get("QA_PASSWORD"), "Faltan QA_USER y QA_PASSWORD de una cuenta de pruebas")
    def test_R004_login_valido(self):
        """QA-R004: inicio de sesión y navegación con una cuenta de pruebas."""
        self.login_page()
        self.driver.find_element(By.ID, "usuario").send_keys(os.environ["QA_USER"])
        self.driver.find_element(By.ID, "contrasena").send_keys(os.environ["QA_PASSWORD"])
        self.driver.find_element(By.CSS_SELECTOR, "button[type=submit]").click()
        try:
            self.wait.until(lambda d: urlparse(d.current_url).path in ("/juego", "/seleccion-gremio"))
        except TimeoutException:
            path = urlparse(self.driver.current_url).path or "/"
            status = self.driver.find_elements(By.CSS_SELECTOR, 'form [role="status"]')
            message = status[0].text.strip() if status else ""
            if message.startswith("¡Bienvenido"):
                message = "La página mostró la bienvenida, pero siguió en el formulario."
            self.fail(f"No se abrió el juego ni la selección de gremio. Ruta actual: {path}. "
                      f"Mensaje del formulario: {message or 'sin mensaje visible'}.")
        self.assertIsNotNone(self.driver.execute_script("return localStorage.getItem('usuario_actual')"))


if __name__ == "__main__":
    unittest.main(verbosity=2)
