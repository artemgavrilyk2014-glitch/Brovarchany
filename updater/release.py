from pathlib import Path as P
import base64,hashlib,sys
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import padding
def release(directory,keypath,version):
 d=P(directory)
 (d/"game.bin").write_bytes((d/"play.html").read_bytes())
 k=serialization.load_pem_private_key(P(keypath).read_bytes(),password=None)
 payload=str(int(version))+'\n'+''.join(hashlib.sha256((d/f).read_bytes()).hexdigest()+'\n' for f in ['play.html','audio26.js'])
 sig=k.sign(('Brovarchany/v1\n'+payload).encode(),padding.PKCS1v15(),hashes.SHA256())
 (d/'release.txt').write_text(payload+base64.b64encode(sig).decode()+'\n')
if __name__=='__main__':release(*sys.argv[1:])
