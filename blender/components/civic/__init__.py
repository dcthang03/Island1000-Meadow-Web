from math import sqrt
from components.meshkit import local,group
from .base import plaza


def design(a):
    _,_,_,w,d,turn=a['placement']
    with local(0,0,0,turn),group(a['label']):
        plaza(w/sqrt(2),d/sqrt(2))
        if a['index']==0:
            from .parliament import parliament
            parliament()
        else:
            from .landmarks import entries
            entries[a['index']-1]()
