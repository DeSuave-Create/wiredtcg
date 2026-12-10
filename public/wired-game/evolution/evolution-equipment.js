window.EvolutionEquipment = [
  {
    "id": "exploit-drive",
    "n": "Exploit Drive",
    "cat": "Offensive",
    "tier": 0,
    "cost": 2,
    "hp": 0,
    "atk": 1,
    "def": 0
  },
  {
    "id": "server",
    "n": "Server",
    "cat": "Offensive",
    "tier": 0,
    "cost": 4,
    "hp": 0,
    "atk": 3,
    "def": 0
  },
  {
    "id": "cpu",
    "n": "CPU",
    "cat": "Offensive",
    "tier": 0,
    "cost": 4,
    "hp": 0,
    "atk": 1,
    "def": 0
  },
  {
    "id": "gpu",
    "n": "GPU",
    "cat": "Offensive",
    "tier": 0,
    "cost": 2,
    "hp": 0,
    "atk": 1,
    "def": 0
  },
  {
    "id": "patch-injector",
    "n": "Patch Injector",
    "cat": "Offensive",
    "tier": 0,
    "cost": 3,
    "hp": 0,
    "atk": 1,
    "def": 0
  },
  {
    "id": "packet-injector",
    "n": "Packet Injector",
    "cat": "Offensive",
    "tier": 0,
    "cost": 4,
    "hp": 0,
    "atk": 1,
    "def": 0
  },
  {
    "id": "overclock-chip",
    "n": "Overclock Chip",
    "cat": "Offensive",
    "tier": 0,
    "cost": 2,
    "hp": 0,
    "atk": 1,
    "def": 0
  },
  {
    "id": "compute-module",
    "n": "Compute Module",
    "cat": "Offensive",
    "tier": 0,
    "cost": 3,
    "hp": 0,
    "atk": 1,
    "def": 0
  },
  {
    "id": "pen-test-drive",
    "n": "Pen Test Drive",
    "cat": "Offensive",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 2,
    "def": 0,
    "recipe": [
      "exploit-drive",
      "server"
    ]
  },
  {
    "id": "advanced-server",
    "n": "Advanced Server",
    "cat": "Offensive",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 2,
    "def": 0,
    "recipe": [
      "cpu",
      "gpu"
    ]
  },
  {
    "id": "multi-core-cpu",
    "n": "Multi-Core CPU",
    "cat": "Offensive",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 2,
    "def": 0,
    "recipe": [
      "patch-injector",
      "packet-injector"
    ]
  },
  {
    "id": "accelerator-card",
    "n": "Accelerator Card",
    "cat": "Offensive",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 2,
    "def": 0,
    "recipe": [
      "overclock-chip",
      "compute-module"
    ]
  },
  {
    "id": "packet-engine",
    "n": "Packet Engine",
    "cat": "Offensive",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 2,
    "def": 0,
    "recipe": [
      "exploit-drive",
      "server"
    ]
  },
  {
    "id": "red-team-toolkit",
    "n": "Red Team Toolkit",
    "cat": "Offensive",
    "tier": 2,
    "cost": 9,
    "hp": 2,
    "atk": 3,
    "def": 0,
    "recipe": [
      "pen-test-drive",
      "advanced-server"
    ]
  },
  {
    "id": "quantum-server",
    "n": "Quantum Server",
    "cat": "Offensive",
    "tier": 2,
    "cost": 9,
    "hp": 2,
    "atk": 3,
    "def": 0,
    "recipe": [
      "multi-core-cpu",
      "accelerator-card"
    ]
  },
  {
    "id": "compute-array",
    "n": "Compute Array",
    "cat": "Offensive",
    "tier": 2,
    "cost": 9,
    "hp": 2,
    "atk": 3,
    "def": 0,
    "recipe": [
      "packet-engine",
      "pen-test-drive"
    ]
  },
  {
    "id": "zero-day-console",
    "n": "Zero Day Console",
    "cat": "Offensive",
    "tier": 3,
    "cost": 14,
    "hp": 2,
    "atk": 4,
    "def": 2,
    "recipe": [
      "red-team-toolkit",
      "quantum-server"
    ]
  },
  {
    "id": "titan-compute-cluster",
    "n": "Titan Compute Cluster",
    "cat": "Offensive",
    "tier": 3,
    "cost": 14,
    "hp": 2,
    "atk": 4,
    "def": 2,
    "recipe": [
      "compute-array",
      "red-team-toolkit"
    ]
  },
  {
    "id": "firewall",
    "n": "Firewall",
    "cat": "Defensive",
    "tier": 0,
    "cost": 3,
    "hp": 0,
    "atk": 0,
    "def": 2
  },
  {
    "id": "armor-plate",
    "n": "Armor Plate",
    "cat": "Defensive",
    "tier": 0,
    "cost": 3,
    "hp": 0,
    "atk": 0,
    "def": 1
  },
  {
    "id": "security-laptop",
    "n": "Security Laptop",
    "cat": "Defensive",
    "tier": 0,
    "cost": 4,
    "hp": 0,
    "atk": 0,
    "def": 1
  },
  {
    "id": "hardware-key",
    "n": "Hardware Key",
    "cat": "Defensive",
    "tier": 0,
    "cost": 2,
    "hp": 0,
    "atk": 0,
    "def": 1
  },
  {
    "id": "vpn-router",
    "n": "VPN Router",
    "cat": "Defensive",
    "tier": 0,
    "cost": 3,
    "hp": 0,
    "atk": 0,
    "def": 1
  },
  {
    "id": "network-filter",
    "n": "Network Filter",
    "cat": "Defensive",
    "tier": 0,
    "cost": 4,
    "hp": 0,
    "atk": 0,
    "def": 1
  },
  {
    "id": "secure-switch",
    "n": "Secure Switch",
    "cat": "Defensive",
    "tier": 0,
    "cost": 2,
    "hp": 0,
    "atk": 0,
    "def": 1
  },
  {
    "id": "access-reader",
    "n": "Access Reader",
    "cat": "Defensive",
    "tier": 0,
    "cost": 3,
    "hp": 0,
    "atk": 0,
    "def": 1
  },
  {
    "id": "reinforced-firewall",
    "n": "Reinforced Firewall",
    "cat": "Defensive",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 0,
    "def": 2,
    "recipe": [
      "firewall",
      "armor-plate"
    ]
  },
  {
    "id": "security-core",
    "n": "Security Core",
    "cat": "Defensive",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 0,
    "def": 2,
    "recipe": [
      "security-laptop",
      "hardware-key"
    ]
  },
  {
    "id": "hardened-laptop",
    "n": "Hardened Laptop",
    "cat": "Defensive",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 0,
    "def": 2,
    "recipe": [
      "vpn-router",
      "network-filter"
    ]
  },
  {
    "id": "secure-gateway",
    "n": "Secure Gateway",
    "cat": "Defensive",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 0,
    "def": 2,
    "recipe": [
      "secure-switch",
      "access-reader"
    ]
  },
  {
    "id": "encryption-module",
    "n": "Encryption Module",
    "cat": "Defensive",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 0,
    "def": 2,
    "recipe": [
      "firewall",
      "armor-plate"
    ]
  },
  {
    "id": "fortress-firewall",
    "n": "Fortress Firewall",
    "cat": "Defensive",
    "tier": 2,
    "cost": 9,
    "hp": 2,
    "atk": 0,
    "def": 3,
    "recipe": [
      "reinforced-firewall",
      "security-core"
    ]
  },
  {
    "id": "protection-orb",
    "n": "Protection Orb",
    "cat": "Defensive",
    "tier": 2,
    "cost": 9,
    "hp": 2,
    "atk": 0,
    "def": 3,
    "recipe": [
      "hardened-laptop",
      "secure-gateway"
    ]
  },
  {
    "id": "secure-workstation",
    "n": "Secure Workstation",
    "cat": "Defensive",
    "tier": 2,
    "cost": 9,
    "hp": 2,
    "atk": 0,
    "def": 3,
    "recipe": [
      "encryption-module",
      "reinforced-firewall"
    ]
  },
  {
    "id": "aegis-firewall",
    "n": "Aegis Firewall",
    "cat": "Defensive",
    "tier": 3,
    "cost": 14,
    "hp": 2,
    "atk": 2,
    "def": 4,
    "recipe": [
      "fortress-firewall",
      "protection-orb"
    ]
  },
  {
    "id": "zero-trust-terminal",
    "n": "Zero Trust Terminal",
    "cat": "Defensive",
    "tier": 3,
    "cost": 14,
    "hp": 2,
    "atk": 2,
    "def": 4,
    "recipe": [
      "secure-workstation",
      "fortress-firewall"
    ]
  },
  {
    "id": "zero-trust-gauntlet",
    "n": "Zero Trust Gauntlet",
    "cat": "Defensive",
    "tier": 4,
    "cost": 18,
    "hp": 4,
    "atk": 1,
    "def": 3,
    "owner": "Mara Steele"
  },
  {
    "id": "recovery-kit",
    "n": "Recovery Kit",
    "cat": "Recovery",
    "tier": 0,
    "cost": 3,
    "hp": 5,
    "atk": 0,
    "def": 0
  },
  {
    "id": "first-aid-kit",
    "n": "First Aid Kit",
    "cat": "Recovery",
    "tier": 0,
    "cost": 3,
    "hp": 3,
    "atk": 0,
    "def": 0
  },
  {
    "id": "backup-drive",
    "n": "Backup Drive",
    "cat": "Recovery",
    "tier": 0,
    "cost": 4,
    "hp": 3,
    "atk": 0,
    "def": 0
  },
  {
    "id": "ups-battery",
    "n": "UPS Battery",
    "cat": "Recovery",
    "tier": 0,
    "cost": 2,
    "hp": 3,
    "atk": 0,
    "def": 0
  },
  {
    "id": "restore-usb",
    "n": "Restore USB",
    "cat": "Recovery",
    "tier": 0,
    "cost": 3,
    "hp": 3,
    "atk": 0,
    "def": 0
  },
  {
    "id": "cooling-fan",
    "n": "Cooling Fan",
    "cat": "Recovery",
    "tier": 0,
    "cost": 4,
    "hp": 3,
    "atk": 0,
    "def": 0
  },
  {
    "id": "spare-battery",
    "n": "Spare Battery",
    "cat": "Recovery",
    "tier": 0,
    "cost": 2,
    "hp": 3,
    "atk": 0,
    "def": 0
  },
  {
    "id": "diagnostic-cable",
    "n": "Diagnostic Cable",
    "cat": "Recovery",
    "tier": 0,
    "cost": 3,
    "hp": 3,
    "atk": 0,
    "def": 0
  },
  {
    "id": "enhanced-recovery-kit",
    "n": "Enhanced Recovery Kit",
    "cat": "Recovery",
    "tier": 1,
    "cost": 6,
    "hp": 5,
    "atk": 0,
    "def": 0,
    "recipe": [
      "recovery-kit",
      "first-aid-kit"
    ]
  },
  {
    "id": "backup-array",
    "n": "Backup Array",
    "cat": "Recovery",
    "tier": 1,
    "cost": 6,
    "hp": 5,
    "atk": 0,
    "def": 0,
    "recipe": [
      "backup-drive",
      "ups-battery"
    ]
  },
  {
    "id": "battery-bank",
    "n": "Battery Bank",
    "cat": "Recovery",
    "tier": 1,
    "cost": 6,
    "hp": 5,
    "atk": 0,
    "def": 0,
    "recipe": [
      "restore-usb",
      "cooling-fan"
    ]
  },
  {
    "id": "thermal-module",
    "n": "Thermal Module",
    "cat": "Recovery",
    "tier": 1,
    "cost": 6,
    "hp": 5,
    "atk": 0,
    "def": 0,
    "recipe": [
      "spare-battery",
      "diagnostic-cable"
    ]
  },
  {
    "id": "recovery-suite",
    "n": "Recovery Suite",
    "cat": "Recovery",
    "tier": 2,
    "cost": 9,
    "hp": 7,
    "atk": 0,
    "def": 1,
    "recipe": [
      "enhanced-recovery-kit",
      "backup-array"
    ]
  },
  {
    "id": "failover-node",
    "n": "Failover Node",
    "cat": "Recovery",
    "tier": 2,
    "cost": 9,
    "hp": 7,
    "atk": 0,
    "def": 1,
    "recipe": [
      "battery-bank",
      "thermal-module"
    ]
  },
  {
    "id": "restore-matrix",
    "n": "Restore Matrix",
    "cat": "Recovery",
    "tier": 2,
    "cost": 9,
    "hp": 7,
    "atk": 0,
    "def": 1,
    "recipe": [
      "enhanced-recovery-kit",
      "backup-array"
    ]
  },
  {
    "id": "enterprise-recovery-suite",
    "n": "Enterprise Recovery Suite",
    "cat": "Recovery",
    "tier": 3,
    "cost": 14,
    "hp": 10,
    "atk": 2,
    "def": 2,
    "recipe": [
      "recovery-suite",
      "failover-node"
    ]
  },
  {
    "id": "continuity-cluster",
    "n": "Continuity Cluster",
    "cat": "Recovery",
    "tier": 3,
    "cost": 14,
    "hp": 10,
    "atk": 2,
    "def": 2,
    "recipe": [
      "restore-matrix",
      "recovery-suite"
    ]
  },
  {
    "id": "spare-parts",
    "n": "Spare Parts",
    "cat": "Engineering",
    "tier": 0,
    "cost": 2,
    "hp": 0,
    "atk": 1,
    "def": 0
  },
  {
    "id": "power-module",
    "n": "Power Module",
    "cat": "Engineering",
    "tier": 0,
    "cost": 3,
    "hp": 0,
    "atk": 1,
    "def": 0
  },
  {
    "id": "toolkit",
    "n": "Toolkit",
    "cat": "Engineering",
    "tier": 0,
    "cost": 4,
    "hp": 0,
    "atk": 1,
    "def": 0
  },
  {
    "id": "ethernet-cable",
    "n": "Ethernet Cable",
    "cat": "Engineering",
    "tier": 0,
    "cost": 2,
    "hp": 0,
    "atk": 1,
    "def": 0
  },
  {
    "id": "ram-stick",
    "n": "RAM Stick",
    "cat": "Engineering",
    "tier": 0,
    "cost": 3,
    "hp": 0,
    "atk": 1,
    "def": 0
  },
  {
    "id": "soldering-station",
    "n": "Soldering Station",
    "cat": "Engineering",
    "tier": 0,
    "cost": 4,
    "hp": 0,
    "atk": 1,
    "def": 0
  },
  {
    "id": "crimp-tool",
    "n": "Crimp Tool",
    "cat": "Engineering",
    "tier": 0,
    "cost": 2,
    "hp": 0,
    "atk": 1,
    "def": 0
  },
  {
    "id": "rack-mount",
    "n": "Rack Mount",
    "cat": "Engineering",
    "tier": 0,
    "cost": 3,
    "hp": 0,
    "atk": 1,
    "def": 0
  },
  {
    "id": "advanced-toolkit",
    "n": "Advanced Toolkit",
    "cat": "Engineering",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 2,
    "def": 0,
    "recipe": [
      "spare-parts",
      "power-module"
    ]
  },
  {
    "id": "power-controller",
    "n": "Power Controller",
    "cat": "Engineering",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 2,
    "def": 0,
    "recipe": [
      "toolkit",
      "ethernet-cable"
    ]
  },
  {
    "id": "integration-kit",
    "n": "Integration Kit",
    "cat": "Engineering",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 2,
    "def": 0,
    "recipe": [
      "ram-stick",
      "soldering-station"
    ]
  },
  {
    "id": "memory-bank",
    "n": "Memory Bank",
    "cat": "Engineering",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 2,
    "def": 0,
    "recipe": [
      "crimp-tool",
      "rack-mount"
    ]
  },
  {
    "id": "automation-workbench",
    "n": "Automation Workbench",
    "cat": "Engineering",
    "tier": 2,
    "cost": 9,
    "hp": 2,
    "atk": 3,
    "def": 0,
    "recipe": [
      "advanced-toolkit",
      "power-controller"
    ]
  },
  {
    "id": "fabrication-node",
    "n": "Fabrication Node",
    "cat": "Engineering",
    "tier": 2,
    "cost": 9,
    "hp": 2,
    "atk": 3,
    "def": 0,
    "recipe": [
      "integration-kit",
      "memory-bank"
    ]
  },
  {
    "id": "integration-workbench",
    "n": "Integration Workbench",
    "cat": "Engineering",
    "tier": 3,
    "cost": 14,
    "hp": 2,
    "atk": 4,
    "def": 2,
    "recipe": [
      "automation-workbench",
      "fabrication-node"
    ]
  },
  {
    "id": "masterwork-toolkit",
    "n": "Masterwork Toolkit",
    "cat": "Engineering",
    "tier": 4,
    "cost": 18,
    "hp": 3,
    "atk": 4,
    "def": 1,
    "owner": "Logan Mercer"
  },
  {
    "id": "field-notes",
    "n": "Field Notes",
    "cat": "Intelligence",
    "tier": 0,
    "cost": 2,
    "hp": 0,
    "atk": 0,
    "def": 1
  },
  {
    "id": "data-tablet",
    "n": "Data Tablet",
    "cat": "Intelligence",
    "tier": 0,
    "cost": 3,
    "hp": 0,
    "atk": 0,
    "def": 1
  },
  {
    "id": "log-reader",
    "n": "Log Reader",
    "cat": "Intelligence",
    "tier": 0,
    "cost": 4,
    "hp": 0,
    "atk": 0,
    "def": 1
  },
  {
    "id": "network-scanner",
    "n": "Network Scanner",
    "cat": "Intelligence",
    "tier": 0,
    "cost": 2,
    "hp": 0,
    "atk": 0,
    "def": 1
  },
  {
    "id": "traffic-monitor",
    "n": "Traffic Monitor",
    "cat": "Intelligence",
    "tier": 0,
    "cost": 3,
    "hp": 0,
    "atk": 0,
    "def": 1
  },
  {
    "id": "audit-clipboard",
    "n": "Audit Clipboard",
    "cat": "Intelligence",
    "tier": 0,
    "cost": 4,
    "hp": 0,
    "atk": 0,
    "def": 1
  },
  {
    "id": "sensor-module",
    "n": "Sensor Module",
    "cat": "Intelligence",
    "tier": 0,
    "cost": 2,
    "hp": 0,
    "atk": 0,
    "def": 1
  },
  {
    "id": "tactical-dashboard",
    "n": "Tactical Dashboard",
    "cat": "Intelligence",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 0,
    "def": 2,
    "recipe": [
      "field-notes",
      "data-tablet"
    ]
  },
  {
    "id": "analytics-console",
    "n": "Analytics Console",
    "cat": "Intelligence",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 0,
    "def": 2,
    "recipe": [
      "log-reader",
      "network-scanner"
    ]
  },
  {
    "id": "threat-sensor",
    "n": "Threat Sensor",
    "cat": "Intelligence",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 0,
    "def": 2,
    "recipe": [
      "traffic-monitor",
      "audit-clipboard"
    ]
  },
  {
    "id": "certification-manual",
    "n": "Certification Manual",
    "cat": "Intelligence",
    "tier": 1,
    "cost": 6,
    "hp": 0,
    "atk": 0,
    "def": 2,
    "recipe": [
      "sensor-module",
      "field-notes"
    ]
  },
  {
    "id": "cyber-command-console",
    "n": "Cyber Command Console",
    "cat": "Intelligence",
    "tier": 2,
    "cost": 9,
    "hp": 2,
    "atk": 0,
    "def": 3,
    "recipe": [
      "tactical-dashboard",
      "analytics-console"
    ]
  },
  {
    "id": "research-array",
    "n": "Research Array",
    "cat": "Intelligence",
    "tier": 2,
    "cost": 9,
    "hp": 2,
    "atk": 0,
    "def": 3,
    "recipe": [
      "threat-sensor",
      "certification-manual"
    ]
  },
  {
    "id": "oracle-dashboard",
    "n": "Oracle Dashboard",
    "cat": "Intelligence",
    "tier": 3,
    "cost": 14,
    "hp": 2,
    "atk": 2,
    "def": 4,
    "recipe": [
      "cyber-command-console",
      "research-array"
    ]
  },
  {
    "id": "certification-archive",
    "n": "Certification Archive",
    "cat": "Intelligence",
    "tier": 3,
    "cost": 14,
    "hp": 2,
    "atk": 2,
    "def": 4,
    "recipe": [
      "cyber-command-console",
      "research-array"
    ]
  },
  {
    "id": "tome-of-certification",
    "n": "Tome of Certification",
    "cat": "Intelligence",
    "tier": 4,
    "cost": 18,
    "hp": 7,
    "atk": 1,
    "def": 2,
    "owner": "Alexandra Grant"
  },
  {
    "id": "coin-pouch",
    "n": "Coin Pouch",
    "cat": "Economy",
    "tier": 0,
    "cost": 2,
    "hp": 3,
    "atk": 0,
    "def": 0
  },
  {
    "id": "btc-ledger",
    "n": "BTC Ledger",
    "cat": "Economy",
    "tier": 0,
    "cost": 3,
    "hp": 3,
    "atk": 0,
    "def": 0
  },
  {
    "id": "recruit-form",
    "n": "Recruit Form",
    "cat": "Economy",
    "tier": 0,
    "cost": 4,
    "hp": 3,
    "atk": 0,
    "def": 0
  },
  {
    "id": "id-badge",
    "n": "ID Badge",
    "cat": "Economy",
    "tier": 0,
    "cost": 2,
    "hp": 3,
    "atk": 0,
    "def": 0
  },
  {
    "id": "payroll-token",
    "n": "Payroll Token",
    "cat": "Economy",
    "tier": 0,
    "cost": 3,
    "hp": 3,
    "atk": 0,
    "def": 0
  },
  {
    "id": "expense-sheet",
    "n": "Expense Sheet",
    "cat": "Economy",
    "tier": 0,
    "cost": 4,
    "hp": 3,
    "atk": 0,
    "def": 0
  },
  {
    "id": "expense-ledger",
    "n": "Expense Ledger",
    "cat": "Economy",
    "tier": 1,
    "cost": 6,
    "hp": 5,
    "atk": 0,
    "def": 0,
    "recipe": [
      "coin-pouch",
      "btc-ledger"
    ]
  },
  {
    "id": "recruit-contract",
    "n": "Recruit Contract",
    "cat": "Economy",
    "tier": 1,
    "cost": 6,
    "hp": 5,
    "atk": 0,
    "def": 0,
    "recipe": [
      "recruit-form",
      "id-badge"
    ]
  },
  {
    "id": "payroll-terminal",
    "n": "Payroll Terminal",
    "cat": "Economy",
    "tier": 1,
    "cost": 6,
    "hp": 5,
    "atk": 0,
    "def": 0,
    "recipe": [
      "payroll-token",
      "expense-sheet"
    ]
  },
  {
    "id": "talent-dashboard",
    "n": "Talent Dashboard",
    "cat": "Economy",
    "tier": 2,
    "cost": 9,
    "hp": 7,
    "atk": 0,
    "def": 1,
    "recipe": [
      "expense-ledger",
      "recruit-contract"
    ]
  },
  {
    "id": "treasury-node",
    "n": "Treasury Node",
    "cat": "Economy",
    "tier": 2,
    "cost": 9,
    "hp": 7,
    "atk": 0,
    "def": 1,
    "recipe": [
      "payroll-terminal",
      "expense-ledger"
    ]
  },
  {
    "id": "elite-contract",
    "n": "Elite Contract",
    "cat": "Economy",
    "tier": 3,
    "cost": 14,
    "hp": 10,
    "atk": 2,
    "def": 2,
    "recipe": [
      "talent-dashboard",
      "treasury-node"
    ]
  },
  {
    "id": "seal-of-authority",
    "n": "Seal of Authority",
    "cat": "Economy",
    "tier": 4,
    "cost": 18,
    "hp": 5,
    "atk": 2,
    "def": 1,
    "owner": "Victor Chase"
  },
  {
    "id": "eternal-power-core",
    "n": "Eternal Power Core",
    "cat": "Engineering",
    "tier": 4,
    "cost": 18,
    "hp": 3,
    "atk": 2,
    "def": 3,
    "owner": "Nathan Volt"
  }
];
