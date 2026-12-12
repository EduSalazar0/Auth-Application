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
- **Unos 5 minutos después:** aparece la aplicación (medido con `Standard_B2ats_v2`). Es lo que tarda la VM en instalar Node y PostgreSQL y en compilar la app.

Prueba rápida de la API:

```powershell
curl.exe http://<ip_publica>/api/health
```

Respuesta esperada: `{"ok":true}`.

### Cambiar región o tamaño (Azure for Students)

Los valores por defecto (`eastus` y `Standard_B1s`) son los que pide el enunciado. Una suscripción **Azure for Students** suele restringir ambos:

- Una política solo permite algunas regiones. En esta suscripción son `northcentralus`, `canadacentral`, `francecentral`, `spaincentral` y `chilecentral`. Con `eastus`, `apply` falla con el error `RequestDisallowedByAzure`.
- `Standard_B1s` aparece como `NotAvailableForSubscription` en esas regiones. Se reemplaza por `Standard_B2ats_v2`, el tamaño de la capa gratuita actual (x64, 2 vCPU, 1 GB de RAM).

Las variables permiten cambiar ambos sin tocar el código:

```powershell
terraform apply -var="azure_region=northcentralus" -var="tamano_vm=Standard_B2ats_v2"
```

## Ver el progreso sin SSH

El NSG solo abre el puerto 80, así que no se puede entrar por SSH desde fuera. Para leer el log del despliegue, usa Run Command:

```powershell
az vm run-command invoke -g rg-techustart-dev -n vm-techustart-dev --command-id RunShellScript --scripts "tail -n 40 /var/log/auth-app-deploy.log"
```

## Eliminar todo (para no gastar crédito)

```powershell
terraform destroy
```
