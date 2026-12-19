/** The nine Terraform resources of the thesis infrastructure, in creation order. */
export const RESOURCE_IDS = ['rg', 'vnet', 'nsg', 'ip', 'subnet', 'assoc', 'nic', 'vm', 'web'] as const;

export type ResourceId = (typeof RESOURCE_IDS)[number];

export const ADDRESS: Record<ResourceId, string> = {
  rg: 'azurerm_resource_group.main',
  vnet: 'azurerm_virtual_network.main',
  nsg: 'azurerm_network_security_group.main',
  ip: 'azurerm_public_ip.main',
  subnet: 'azurerm_subnet.main',
  assoc: 'azurerm_subnet_network_security_group_association.main',
  nic: 'azurerm_network_interface.main',
  vm: 'azurerm_linux_virtual_machine.main',
  web: 'null_resource.web_provisioning',
};

const PREFIX = 'diploma-website-iac-automation';

/** Short illustrative HCL for the diagram. It is not a copy of the thesis configuration. */
export const HCL: Record<ResourceId, string> = {
  rg: `resource "azurerm_resource_group" "main" {
  name     = "${PREFIX}-development-rg"
  location = var.location
}`,
  vnet: `resource "azurerm_virtual_network" "main" {
  name                = "${PREFIX}-vnet"
  address_space       = ["10.0.0.0/16"]
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
}`,
  nsg: `resource "azurerm_network_security_group" "main" {
  name                = "${PREFIX}-nsg"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name

  security_rule {
    name                       = "allow-http"
    priority                   = 100
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "80"
    source_address_prefix      = "*"
    destination_address_prefix = "*"
  }
  # similar rules for 443 and 22
}`,
  ip: `resource "azurerm_public_ip" "main" {
  name                = "${PREFIX}-publicip"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  allocation_method   = "Static"
  sku                 = "Standard"
}`,
  subnet: `resource "azurerm_subnet" "main" {
  name                 = "${PREFIX}-subnet"
  resource_group_name  = azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main.name
  address_prefixes     = ["10.0.1.0/24"]
}`,
  assoc: `resource "azurerm_subnet_network_security_group_association" "main" {
  subnet_id                 = azurerm_subnet.main.id
  network_security_group_id = azurerm_network_security_group.main.id
}`,
  nic: `resource "azurerm_network_interface" "main" {
  name                = "${PREFIX}-nic"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name

  ip_configuration {
    name                          = "internal"
    subnet_id                     = azurerm_subnet.main.id
    private_ip_address_allocation = "Dynamic"
    public_ip_address_id          = azurerm_public_ip.main.id
  }
}`,
  vm: `resource "azurerm_linux_virtual_machine" "main" {
  name                  = "${PREFIX}-vm"
  size                  = var.size
  location              = azurerm_resource_group.main.location
  resource_group_name   = azurerm_resource_group.main.name
  network_interface_ids = [azurerm_network_interface.main.id]
  admin_username        = var.admin_username

  admin_ssh_key {
    username   = var.admin_username
    public_key = file(var.ssh_public_key_path)
  }

  os_disk {
    caching              = "ReadWrite"
    storage_account_type = "Standard_LRS"
  }

  source_image_reference {
    publisher = "Canonical"
    offer     = "0001-com-ubuntu-server-jammy"
    sku       = "22_04-lts"
    version   = "latest"
  }
}`,
  web: `resource "null_resource" "web_provisioning" {
  triggers = {
    vm_id = azurerm_linux_virtual_machine.main.id
  }

  connection {
    type        = "ssh"
    host        = azurerm_public_ip.main.ip_address
    user        = var.admin_username
    private_key = file(var.ssh_private_key_path)
  }

  provisioner "remote-exec" {
    inline = [
      "sudo apt-get update",
      "sudo apt-get install -y nginx",
    ]
  }
}`,
};
