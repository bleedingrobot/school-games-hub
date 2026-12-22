"""Fetches the start of each word's drawings from Google's Quick, Draw! collection (CC BY 4.0).
Usage: python fetch.py <folder> -> <folder>/<word>.ndjson"""
import os, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
W="""airplane;ant;apple;banana;bed;bee;bicycle;bird;book;bowtie;bridge;bucket;bus;butterfly;cactus;cake;camera;candle;car;carrot;castle;cat;chair;clock;cloud;cookie;cow;crab;crown;cup;diamond;dog;dolphin;donut;door;drums;ear;elephant;envelope;eye;eyeglasses;fish;flower;fork;giraffe;grapes;guitar;hamburger;hand;hat;helicopter;hot air balloon;house;ice cream;key;ladder;leaf;light bulb;lightning;lion;lollipop;moon;mountain;mouse;mushroom;octopus;owl;palm tree;pants;parachute;pear;pencil;penguin;pig;pineapple;pizza;popsicle;rabbit;rainbow;sailboat;sandwich;scissors;shark;sheep;shoe;skateboard;smiley face;snail;snake;snowflake;snowman;soccer ball;spider;star;strawberry;submarine;sun;sword;swan;t-shirt;table;television;tent;tooth;traffic light;train;tree;truck;umbrella;watermelon;whale;windmill;frog;rollerskates;teapot;canoe;foot;fire hydrant""".split(";")
B="https://storage.googleapis.com/quickdraw_dataset/full/simplified/"
def f(w):
    p=os.path.join(sys.argv[1], w.replace(" ","_")+".ndjson")
    if os.path.exists(p): return w,0
    for t in range(4):
        try:
            r=urllib.request.Request(B+urllib.parse.quote(w)+".ndjson",headers={"Range":"bytes=0-5400000"})
            d=urllib.request.urlopen(r,timeout=100).read(); d=d[:d.rfind(b"\n")]
            open(p,"wb").write(d); return w,d.count(b"\n")
        except Exception as e: err=e
    return w,err
with ThreadPoolExecutor(10) as x:
    for r in x.map(f,W): print(*r,flush=True)
