# Give Cronus a home on the L13 Yoga

**First flight takes place in a temporary Ubuntu session.** Use the fresh 64 GB SD card and its USB reader as boot media. Leave the ThinkPad's internal 256 GB drive alone. Deleted Windows files might still be recoverable. This test requires no installation or disk partitioning on the ThinkPad.

The Linux kit includes the simulation, observer, two sample worlds and a Node.js 24.22.3 Linux x64 runtime with its license. The Ubuntu operating system comes separately. The station works offline once extracted. With 8 GB of memory, start with just Ubuntu, the station and one browser tab.

## 1 · On the working Windows PC

Want to try the world first? Download [Cronus.html](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Cronus.html), open the downloaded file in Edge or Chrome and use **Archive → Save world** to keep a moment. This step takes no SD card.

1. Download the **Desktop image for 64-bit PC (AMD64)** from [Ubuntu 24.04 LTS](https://releases.ubuntu.com/24.04/). AMD64 works on the Intel Core in the photo. Keep the ISO intact.
2. Download [Rufus](https://rufus.ie/) and [Cronus-Linux-x64.tar.gz](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Cronus-Linux-x64.tar.gz) to the PC. Keep a copy on the PC. You can compare the output of PowerShell's `Get-FileHash` for each image with [Ubuntu's SHA256SUMS](https://releases.ubuntu.com/24.04/SHA256SUMS) and [the kit checksum](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Cronus-Linux-x64.sha256).
3. Unplug unrelated external storage. Insert the blank SD card into its reader and plug the reader into the PC. In Rufus, identify **Device** by its reader name and capacity, around 59.6 GiB for a 64 GB card. If unsure, close Rufus, eject the reader and check which device disappears. Stop if it cannot be identified.
4. **Writing the image erases the selected device.** Verify the card a second time. Select the Ubuntu ISO under **Boot selection → SELECT**. Use GPT and UEFI if offered, keep filesystem defaults and use ISO Image mode if asked. Choose **START** only with the blank card selected. Follow [Ubuntu's USB instructions](https://ubuntu.com/tutorials/create-a-usb-stick-on-windows) if your Rufus version looks different.
5. Wait for **READY**. Close Rufus. Decline any Windows prompt to format a partition. If the large Ubuntu volume is writable, copy `Cronus-Linux-x64.tar.gz` directly onto it next to the Ubuntu folders. Do this **after** writing the ISO. Leave the archive compressed. If it is read-only, use a second USB device for the kit or download it again in Firefox during the trial. Eject the reader safely.

## 2 · On the ThinkPad

1. Set the computer on a hard clear surface with the vents free and the lid open. Connect a compatible Lenovo laptop charger or suitably rated USB-C Power Delivery supply and cable. A phone cable alone cannot install Ubuntu. Connect the reader directly.
2. Power on and tap **F12** repeatedly at the Lenovo logo. Try **Fn + F12** or **Enter** followed by **F12** if needed. Choose the USB reader in the one-time boot menu, often called **USB HDD**. Keep the existing firmware security settings. If it is missing, try another USB port, then a conventional USB flash drive (16 GB or larger) prepared the same way. Some readers cannot boot.
3. Pick **Try or Install Ubuntu** if that is the first menu entry. When asked, choose **Try Ubuntu**. Stay in the live desktop. Leave internal drives unopened. Stop if the only option shown would install, partition or erase anything.
4. Open Terminal with **Ctrl + Alt + T**. For an archive on the boot medium run the following lines one at a time. If the archive is missing, use Files to copy it into Downloads and replace `/cdrom/` below with `"$HOME"/Downloads/`.

```bash
cd "$HOME"
tar -xzf /cdrom/Cronus-Linux-x64.tar.gz
cd "$HOME/Cronus"
bash station/start.sh
```

5. Leave the terminal running and open **http://127.0.0.1:4173/** in Firefox. The tick count should climb. Close the tab, wait a minute, open it again and check the count and **Station saved**. **Freeze view** holds the display while time continues. The service listens only on this computer.
6. **Try Ubuntu is temporary.** Before shutdown, use **Archive → Save world** and copy the JSON to a separate writable device. Files in the live session's Home and Downloads can vanish at shutdown. Press **Ctrl + C** in Terminal to stop the station. Shut down from the Ubuntu menu and remove the boot medium when prompted.

## 3 · Later, for continuous use

After recovering any wanted files and deciding on a permanent system, use a persistent Ubuntu installation on SSD for the world. A live SD session is a trial. This guide leaves the OS installation and any disk erasure for a separate decision. On a persistent installation, extract the kit into Home again. You can start with a downloaded world on the **first run only**.

```bash
cd "$HOME/Cronus"
CRONUS_IMPORT="$HOME/Downloads/my-world.json" bash station/start.sh
```

Substitute the actual filename, or omit the import for a fresh universe. The import is ignored if a checkpoint exists. Confirm the world, then stop it with **Ctrl + C**. To start automatically at login use the following from the extracted Cronus folder.

```bash
bash station/install.sh
systemctl --user status cronus.service
```

The installer copies files to `~/.local/opt/cronus`, adds a systemd user unit and starts it. It declines to overwrite an existing installation. For automatic startup at boot without signing in, Ubuntu can also enable lingering for the user with `loginctl enable-linger "$USER"`. This affects all of that user's services. Use a dedicated account if desired. Check startup after reboot. Set automatic suspend on AC power to off, allow the screen to blank, keep vents clear, and check temperatures, battery health and fan operation before leaving it unattended. Suspend and power loss pause simulated time.

**Preservation.** Every minute and on clean shutdown the service alternates two validated, atomically replaced files in `~/.local/share/cronus/`. Up to seven rotating daily copies live there too. Copy this directory regularly to a separate drive. A power cut may cost the time since the last save. Keep a separate backup even when the station is healthy.

If both main files fail, stop the station, preserve the entire folder, and test a daily copy in a new empty directory. This leaves the original saves in place. Substitute the actual day file.

```bash
systemctl --user stop cronus.service
cd "$HOME/Cronus"
CRONUS_HOME="$(mktemp -d "$HOME/cronus-recovery.XXXXXX")" CRONUS_IMPORT="$HOME/.local/share/cronus/day-0.json" bash station/start.sh
```

To stop automatic startup while retaining saves, run `systemctl --user disable --now cronus.service`. If you enabled lingering solely for this experiment, you can reverse it with `loginctl disable-linger "$USER"`.
