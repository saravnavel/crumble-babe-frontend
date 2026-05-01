import urllib.request
import aspose.threed as a3d

# Download the file
url = 'https://gorgeous-malabi-bf6c3d.netlify.app/models/WHITHY.glb'
urllib.request.urlretrieve(url, 'WHITHY.fbx')

# Convert the file
scene = a3d.Scene.from_file('WHITHY.fbx')
scene.save('WHITHY.glb', a3d.FileFormat.GLTF2_BINARY)

print('Conversion successful')
