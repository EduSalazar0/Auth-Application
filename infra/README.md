# TechUStart: servidor de desarrollo en Azure con Terraform

Terraform levanta en Azure una máquina virtual Linux (Ubuntu Server de Canonical) que, al encenderse,
instala **Apache** y despliega **Auth-Application**, una app de login y CRUD de usuarios
([repositorio](https://github.com/EduSalazar0/Auth-Application)) hecha con React, Node/Express y PostgreSQL.

## Arquitectura

```
Internet ──80/HTTP──► NSG (solo puerto 80) ──► IP pública ──► NIC ──► VM Ubuntu (Standard_B1s)
                                                                       │
                                                         Apache :80 ───┤ /      → front-end React (archivos estáticos)
                                                                       │ /api/* → Node/Express :4001 (solo localhost)
                                                                       └─ PostgreSQL :5432 (solo localhost)
```

Todo entra por el puerto 80. La API y la base de datos solo escuchan dentro de la VM.

## Archivos

| Archivo | Contenido |
|---|---|
| `variables.tf` | `azure_region` (por defecto `eastus`) y `tamano_vm` (por defecto `Standard_B1s`) |
| `main.tf` | En orden: bloque `terraform` (azurerm `~> 4.0`), `provider` con `features {}`, grupo de recursos, VNet, subred, IP pública, NSG (solo puerto 80), NIC, VM Linux con `custom_data` y salida con la IP pública |
| `scripts/instalar.sh.tftpl` | Script Bash que Terraform codifica en Base64 (`custom_data`). Instala Apache (`sudo apt update && sudo apt install apache2 -y`) y despliega la aplicación |

### Por qué no se rompe con actualizaciones

- `version = "~> 4.0"` fija el proveedor de Azure a la serie 4.x. Una versión 5.0 con cambios incompatibles no se instalará sola.
- `.terraform.lock.hcl` registra la versión exacta descargada. Hay que subirlo al repositorio.
- La aplicación se despliega desde un **commit fijo** (`app_commit` en `main.tf`), no desde la última versión de `main`.
- `npm ci` instala exactamente las versiones de `package-lock.json`.

## Requisitos previos

- [Terraform](https://developer.hashicorp.com/terraform/install) 1.5 o superior
- [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli) con una suscripción activa (por ejemplo, Azure for Students)
- Una llave SSH en `~/.ssh/id_rsa.pub`. Si no la tienes, créala con:

```powershell
ssh-keygen -t rsa -b 4096
```

## Despliegue

`az login` y `ssh-keygen` funcionan desde cualquier carpeta. Los comandos `terraform` se ejecutan **dentro de `infra/`**:

```powershell
cd infra
```

```powershell
az login
```

```powershell
$env:ARM_SUBSCRIPTION_ID = az account show --query id -o tsv
```

```powershell
terraform init
```

```powershell
terraform plan
```

```powershell
terraform apply
```

Al terminar, Terraform imprime `ip_publica` y `url_aplicacion`.

- **De inmediato:** la URL muestra la página temporal de Apache.
- **Entre 10 y 15 minutos después:** aparece la aplicación. En una B1s, la instalación de Node y PostgreSQL y la compilación tardan ese tiempo.

Prueba rápida de la API:

```powershell
curl.exe http://<ip_publica>/api/health
```

Respuesta esperada: `{"ok":true}`.

### Cambiar región o tamaño

```powershell
terraform apply -var="azure_region=eastus2" -var="tamano_vm=Standard_B2s"
```

Las suscripciones Azure for Students pueden restringir regiones o tamaños. Si `eastus` falla, prueba otra región permitida.

## Ver el progreso sin SSH

El NSG solo abre el puerto 80, así que no se puede entrar por SSH desde fuera. Para leer el log del despliegue, usa Run Command:

```powershell
az vm run-command invoke -g rg-techustart-dev -n vm-techustart-dev --command-id RunShellScript --scripts "tail -n 40 /var/log/auth-app-deploy.log"
```

## Eliminar todo (para no gastar crédito)

```powershell
terraform destroy
```
