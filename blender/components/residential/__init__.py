from ..garden import garden
from ..meshkit import group
from .base import Residence


def design(a):
    if a['size']==2:
        from .small import compose
    else:
        from .large import compose
    lot=Residence(a)
    garden(lot.d,lot.style==3)
    with group('Boundary | '+a['label']):
        lot.edges()
    compose(lot)
