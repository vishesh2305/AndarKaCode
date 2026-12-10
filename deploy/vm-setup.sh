#!/usr/bin/env bash
# Phase 1: set up a fresh Ubuntu VM (22.04 or 24.04, ARM or x86) to run AndarKaCode with no laptop.
# Run as a user with sudo, from a clone of the repository, after filling in deploy/.env (deploy/vm.env.example):
#   git clone https://github.com/vishesh2305/AndarKaCode.git && cd AndarKaCode
#   cp deploy/vm.env.example deploy/.env && nano deploy/.env
#   bash deploy/vm-setup.sh
# Safe to run again: each step skips what is already done. Then point web/vercel.json at API_HOST.
set -euo pipefail
cd "$(dirname "$0")/.."

[ -f deploy/.env ] || { echo "deploy/.env is missing: copy deploy/vm.env.example and fill it in"; exit 1; }
chmod 600 deploy/.env
API_HOST=$(grep -E '^API_HOST=' deploy/.env | cut -d= -f2-)

echo "== Docker"
if ! command -v docker >/dev/null; then
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker "$USER"
fi

echo "== gVisor (the sandbox runtime for generated apps)"
if ! command -v runsc >/dev/null; then
  curl -fsSL https://gvisor.dev/archive.key | sudo gpg --dearmor -o /usr/share/keyrings/gvisor-archive-keyring.gpg
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/gvisor-archive-keyring.gpg] https://storage.googleapis.com/gvisor/releases release main" \
    | sudo tee /etc/apt/sources.list.d/gvisor.list >/dev/null
  sudo apt-get update -q && sudo apt-get install -y -q runsc
  sudo runsc install
  sudo systemctl restart docker
fi
sudo docker run --rm --runtime=runsc hello-world >/dev/null && echo "gVisor works"

echo "== Firewall: ports 80 and 443 (Oracle's Ubuntu images reject them in iptables)"
if sudo iptables -C INPUT -j REJECT --reject-with icmp-host-prohibited 2>/dev/null; then
  for port in 80 443; do
    sudo iptables -C INPUT -p tcp --dport "$port" -j ACCEPT 2>/dev/null || sudo iptables -I INPUT 5 -p tcp --dport "$port" -j ACCEPT
  done
  if command -v netfilter-persistent >/dev/null; then sudo netfilter-persistent save; fi
fi
echo "Also open TCP 80 and 443 in the cloud provider's own firewall (Oracle: the subnet's security list)."

echo "== AndarKaCode"
compose() { sudo docker compose -f deploy/docker-compose.yml -f deploy/vm.yml --env-file deploy/.env --profile server-1 --profile server-2 "$@"; }
compose up -d --build
compose ps

echo "== Check (the certificate can take a minute on the first start)"
for _ in $(seq 1 30); do
  if curl -fsS "https://$API_HOST/readyz" >/dev/null 2>&1; then echo "Ready: https://$API_HOST/readyz"; exit 0; fi
  sleep 5
done
echo "Not ready yet. The logs:"
compose logs --tail 50
exit 1
