def design(a):
    if a['kind']=='harbor':
        from .harbor import build
    else:
        from .ship import build
    build()
