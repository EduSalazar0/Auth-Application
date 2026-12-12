# =============================================================================
# TechUStart - Servidor de desarrollo en Azure con Terraform
# Despliega la aplicación Auth-Application (React + Node/Express + PostgreSQL)
# en una VM Linux, publicada por Apache en el puerto 80.
# =============================================================================

# 1. Bloque de configuración de Terraform: bloqueo de versiones -----------------
terraform {
  required_version = ">= 1.5.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0" # acepta 4.x, nunca 5.0: el script no se rompe con actualizaciones mayores
    }
  }
}

# 2. Proveedor ---------------------------------------------------------------
# La suscripción se toma de la variable de entorno ARM_SUBSCRIPTION_ID
# (obligatoria en azurerm 4.x). Ver README.
provider "azurerm" {
  features {}
}

# Valores fijos del proyecto (no son variables de entrada)
locals {
  prefijo        = "techustart-dev"
  admin_usuario  = "azureuser"
  llave_ssh_ruta = pathexpand("~/.ssh/id_rsa.pub")

  # Commit fijo de la aplicación: siempre se despliega exactamente el mismo código
  app_repo   = "https://github.com/EduSalazar0/Auth-Application.git"
  app_commit = "4017462c71726219d50a849d8b796b0c3f1f3cf9"

  etiquetas = {
    proyecto = "TechUStart"
    entorno  = "desarrollo"
    app      = "Auth-Application"
  }
}

# 3. Grupo de recursos -------------------------------------------------------
resource "azurerm_resource_group" "rg" {
  name     = "rg-${local.prefijo}"
  location = var.azure_region
  tags     = local.etiquetas
}

# 4. Red básica: red virtual, subred e IP pública ----------------------------
resource "azurerm_virtual_network" "vnet" {
  name                = "vnet-${local.prefijo}"
  address_space       = ["10.0.0.0/16"]
  location            = azurerm_resource_group.rg.location
  resource_group_name = azurerm_resource_group.rg.name
  tags                = local.etiquetas
}

resource "azurerm_subnet" "subred" {
  name                 = "snet-${local.prefijo}"
  resource_group_name  = azurerm_resource_group.rg.name
  virtual_network_name = azurerm_virtual_network.vnet.name
  address_prefixes     = ["10.0.1.0/24"]
}

resource "azurerm_public_ip" "ip_publica" {
  name                = "pip-${local.prefijo}"
  location            = azurerm_resource_group.rg.location
  resource_group_name = azurerm_resource_group.rg.name
  allocation_method   = "Static"
  sku                 = "Standard"
  tags                = local.etiquetas
}

# 5. Grupo de seguridad de red: SOLO el puerto 80 (HTTP) entrante -------------
resource "azurerm_network_security_group" "nsg" {
  name                = "nsg-${local.prefijo}"
  location            = azurerm_resource_group.rg.location
  resource_group_name = azurerm_resource_group.rg.name
  tags                = local.etiquetas

  security_rule {
    name                       = "Permitir-HTTP-80"
    priority                   = 100
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "80"
    source_address_prefix      = "*"
    destination_address_prefix = "*"
  }
}

# 6. Interfaz de red: vinculada a la subred y a la IP pública ------------------
resource "azurerm_network_interface" "nic" {
  name                = "nic-${local.prefijo}"
  location            = azurerm_resource_group.rg.location
  resource_group_name = azurerm_resource_group.rg.name
  tags                = local.etiquetas

  ip_configuration {
    name                          = "ipconfig-principal"
    subnet_id                     = azurerm_subnet.subred.id
    private_ip_address_allocation = "Dynamic"
    public_ip_address_id          = azurerm_public_ip.ip_publica.id
  }
}

# Aplica el NSG (regla del puerto 80) a la tarjeta de red de la VM
resource "azurerm_network_interface_security_group_association" "nic_nsg" {
  network_interface_id      = azurerm_network_interface.nic.id
  network_security_group_id = azurerm_network_security_group.nsg.id
}

# 7. Máquina virtual Linux -----------------------------------------------------
resource "azurerm_linux_virtual_machine" "vm" {
  name                  = "vm-${local.prefijo}"
  location              = azurerm_resource_group.rg.location
  resource_group_name   = azurerm_resource_group.rg.name
  size                  = var.tamano_vm
  admin_username        = local.admin_usuario
  network_interface_ids = [azurerm_network_interface.nic.id]
  tags                  = local.etiquetas

  # Credenciales SSH básicas: solo llave pública, sin contraseña
  disable_password_authentication = true
  admin_ssh_key {
    username   = local.admin_usuario
    public_key = file(local.llave_ssh_ruta)
  }

  os_disk {
    name                 = "osdisk-${local.prefijo}"
    caching              = "ReadWrite"
    storage_account_type = "Standard_LRS"
    disk_size_gb         = 30
  }

  # Imagen Ubuntu Server de Canonical (24.04 LTS)
  source_image_reference {
    publisher = "Canonical"
    offer     = "ubuntu-24_04-lts"
    sku       = "server"
    version   = "latest"
  }

  # Automatización: script Bash codificado en Base64 que se ejecuta al primer
  # arranque. Instala Apache y despliega la aplicación.
  custom_data = base64encode(templatefile("${path.module}/scripts/instalar.sh.tftpl", {
    app_repo   = local.app_repo
    app_commit = local.app_commit
  }))

  # Diagnóstico de arranque (permite ver la consola serie desde el portal)
  boot_diagnostics {}
}

# 8. Salidas ---------------------------------------------------------------------
output "ip_publica" {
  description = "Dirección IP pública asignada a la VM"
  value       = azurerm_public_ip.ip_publica.ip_address
}

output "url_aplicacion" {
  description = "URL para abrir la aplicación en el navegador"
  value       = "http://${azurerm_public_ip.ip_publica.ip_address}"
}
