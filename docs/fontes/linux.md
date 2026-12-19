# Fontes — Linux (piloto de aprofundamento)

Registro de fontes consultadas para o enriquecimento das 14 aulas da trilha Linux.
Data da consulta: 2026-12-19.

## Fontes primárias / oficiais
- GNU Bash Manual (Bash Reference Manual). https://www.gnu.org/software/bash/manual/bash.html (redirecionamentos, PATH, execução de comandos, shell)
- Linux man-pages project: chmod(1). https://man7.org/linux/man-pages/man1/chmod.1.html
- Linux man-pages project: umask(2). https://man7.org/linux/man-pages/man2/umask.2.html
- systemd systemctl (freedesktop). https://www.freedesktop.org/software/systemd/man/latest/systemctl.html
- systemd/journald overview (freedesktop man pages). https://www.freedesktop.org/software/systemd/man/latest/
- nftables project/wiki. https://wiki.nftables.org/wiki-nftables/index.php/Main_Page
- Ubuntu Security/Server docs — Firewall (ufw, nftables, iptables-nft). https://documentation.ubuntu.com/server/how-to/security/firewalls/ ; https://documentation.ubuntu.com/security/security-features/network/firewall/nftables

## Documentação de distribuição (curadoria forte)
- Red Hat Enterprise Linux 9 — Managing systemd / systemctl / services. https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/configuring_basic_system_settings/managing-systemd_configuring-basic-system-settings
- Red Hat Enterprise Linux 9 — Troubleshooting problems by using log files / journalctl. https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/configuring_basic_system_settings/assembly_troubleshooting-problems-using-log-files_configuring-basic-system-settings
- Red Hat (developers) — systemd commands cheat sheet. https://developers.redhat.com/cheat-sheets/systemd-commands-cheat-sheet
- Red Hat Enterprise Linux 7 — Automating system tasks (cron/crontab). https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/7/html/system_administrators_guide/ch-automating_system_tasks
- Red Hat Blog — How to schedule jobs using the Linux cron utility. https://www.redhat.com/en/blog/linux-cron-command
- SUSE SLES 15 — The systemd daemon / journalctl. https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-systemd.html

## Materiais didáticos confiáveis (comunidade/educacionais)
- The Linux Command Line (William Shotts) / linuxcommand.org (TLCL). https://linuxcommand.org/tlcl.php ; https://linuxcommand.org/
- Linux Journey — Permissions. https://labex.io/linuxjourney/courses/permissions
- DigitalOcean Community Tutorials (revisados, com data): How to Set Permissions in Linux: A Guide to chmod and chown (2025). https://www.digitalocean.com/community/tutorials/how-to-set-permissions-linux
- DigitalOcean — Linux Permissions Basics and How to Use Umask on a VPS (2013, conceitos ainda válidos). https://www.digitalocean.com/community/tutorials/linux-permissions-basics-and-how-to-use-umask-on-a-vps
- DigitalOcean — An Introduction to Linux Permissions. https://www.digitalocean.com/community/tutorials/an-introduction-to-linux-permissions
- TLDP — Bash Guide for Beginners (Machtelt Garrels). https://tldp.org/LDP/Bash-Beginners-Guide/html/index.html (PDF: https://tldp.org/LDP/Bash-Beginners-Guide/Bash-Beginners-Guide.pdf)
- LinuxDoc — Firewall HOWTO (nftables/ufw/firewalld) e Linux Network Administrator's Guide. https://www.linuxdoc.org/HOWTO/Firewall-HOWTO.html ; https://www.linuxdoc.org/LDP/nag2/
- Debian Reference — permissions / commands. https://www.debian.org/doc/manuals/debian-reference/ch01

## Fóruns / comunidade (usados para armadilhas e dúvidas reais; não como fonte primária de especificação)
- Unix & Linux Stack Exchange (padrões de dúvidas sobre chmod/systemd/cron/ssh). https://unix.stackexchange.com/
- Ask Ubuntu (dúvidas práticas Ubuntu/ufw/systemctl). https://askubuntu.com/
- Stack Overflow (shell/cron/redirecionamento). https://stackoverflow.com/

## Notas de uso
- Fatos normativos (sintaxe/semântica de opções) foram cruzados com manuais/man pages ou docs oficiais.
- Fóruns foram usados para identificar armadilhas frequentes e linguagem de dúvida real; a afirmação final foi confirmada em documentação.
- Nenhuma chave `forge.study.*` ou ID de aula foi alterada; enriquecimento é aditivo.

## Fontes adicionais (aprofundamento 20 aulas avançadas — 8.6 a 8.9)
- GNU Bash Reference Manual (expansão, quoting, arrays, trap, getopts, set). https://www.gnu.org/software/bash/manual/bash.html
- man7.org: bash(1), signal(7), proc(5), syscalls(2). https://man7.org/linux/man-pages/
- LinuxCommand.org / TLCL (Shotts) — scripting, processos, permissões. https://linuxcommand.org/tlcl.php
- Red Hat / systemd: systemctl/journalctl, drop-ins, hardening. https://docs.redhat.com/ ; https://www.freedesktop.org/software/systemd/man/latest/
- Debian/Ubuntu admin: apt, fstab, ufw, users/sudo. https://wiki.debian.org/ ; https://documentation.ubuntu.com/
- Kernel docs: /proc, memory management, filesystems. https://docs.kernel.org/
- Linux Journey (permissions/users/processes) + DigitalOcean community (cron, ufw, systemd) para armadilhas práticas.
- Fóruns (padrões de erro reais): Unix & Linux Stack Exchange, Ask Ubuntu — usados para armadilhas, confirmados com man/docs.

Nota: módulos 8.6–8.9 (20 aulas) enriquecidos com os mesmos campos do piloto; IDs/ordem/forge.study* preservados.
