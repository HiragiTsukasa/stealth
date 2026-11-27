from PIL import Image;import glob,sys
fs=sorted(glob.glob(sys.argv[1]));n=int(sys.argv[3]) if len(sys.argv)>3 else 4
ims=[Image.open(f).resize((195,380)) for f in fs]
W=Image.new('RGB',(195*n,380*((len(ims)+n-1)//n)),'white')
for i,im in enumerate(ims):W.paste(im,((i%n)*195,(i//n)*380))
W.save(sys.argv[2]);print([f.split('/')[-1] for f in fs])
