# AI Dog

## Credits

If you plan to publish this online, you must credit the original creators:

- Dog model by [Kyle Kip](https://sketchfab.com/kylekip)  
- Dog model animated by [Ken Choo](https://sketchfab.com/kenchoo)  
- House model by [Zhenya Rech](https://sketchfab.com/zhenyarech)  
- Webpage by [wokki20.nl](https://wokki20.nl)  
- Skybox day by [ZenithGN](https://www.doomworld.com/profile/59806-zenithgn/) and filled in by GPT-5  

---

## Hosting Instructions (Apache)

This project is a simple browser-based site with:

- index.html  
- script.js  
- styles.css  

### Steps to host locally

1. Make sure Apache is installed. On Ubuntu/Debian:  

```
sudo apt update
sudo apt install apache2
```

2. Move your project folder into the Apache web directory:  

```
sudo cp -r /path/to/your/project /var/www/html/ai-dog
```

3. Make sure the permissions are correct:  

```
sudo chown -R www-data:www-data /var/www/html/ai-dog
sudo chmod -R 755 /var/www/html/ai-dog
```

4. Open your browser and go to:  

```
http://localhost/ai-dog/
```

### Optional: Enable .htaccess for custom settings

1. Allow .htaccess overrides in Apache config:  

```
sudo nano /etc/apache2/sites-available/000-default.conf
```

Make sure inside `<Directory /var/www/html>` you have:  

```
AllowOverride All
```

2. Restart Apache:  

```
sudo systemctl restart apache2
```

---

That's it! Your simple 3-file site should now be running locally or on any Apache server.
