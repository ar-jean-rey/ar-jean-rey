def photo_test(page):
    import base64
    image = page.evaluate("document.createElement('canvas').toDataURL('image/png')")
    page.set_input_files("#photoAvatar", {
        "name": "profil.png", "mimeType": "image/png",
        "buffer": base64.b64decode(image.split(",")[1])
    })
    page.wait_for_selector("#imageProfil[src]")
