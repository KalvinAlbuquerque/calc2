import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.models.applications import CentroidCurvesRequest, CentroidPolygonRequest
from app.services.centroid import centroid_curves, centroid_polygon


@pytest.mark.parametrize('f,g,a,b,expected', [
    ('x', 'x^2', '0', '1', (0.5, 0.4)),
    ('0', 'x', '-1', '1', (0, 0)),
    ('-2', '-1', '0', '2', (1, -1.5)),
])
def test_curves_centroid(f, g, a, b, expected):
    result = centroid_curves(CentroidCurvesRequest(mode='curves', f=f, g=g, a=a, b=b))
    assert (result.x, result.y) == pytest.approx(expected)
    assert result.prepared.request.g == g


def test_concave_polygon_centroid_independent_of_orientation():
    polygon = [(0, 0), (3, 0), (3, 1), (1, 1), (1, 3), (0, 3)]
    for points in (polygon, polygon[::-1]):
        result = centroid_polygon(CentroidPolygonRequest(mode='polygon', points=points))
        assert result.area_latex == '5'
        assert (result.x, result.y) == pytest.approx((1.1, 1.1))


@pytest.mark.parametrize('points, message', [
    ([(0, 0), (2, 2), (0, 2), (2, 0)], 'cruza'),
    ([(0, 0), (3, 0), (1, 0), (1, 2)], 'sobrepor'),
    ([(0, 0), (3, 0), (1, 2), (0, 0)], 'uma única vez'),
])
def test_invalid_polygon(points, message):
    with pytest.raises(ValueError, match=message):
        centroid_polygon(CentroidPolygonRequest(mode='polygon', points=points))


def test_centroid_endpoint_accepts_both_modes_and_rejects_zero_area():
    client = TestClient(app)
    inputs = [
        ({'mode': 'polygon', 'points': [[0, 0], [3, 0], [0, 3]]}, 200, (1, 1)),
        ({'mode': 'curves', 'f': 'x', 'g': 'x^2', 'a': '0', 'b': '1'}, 200, (0.5, 0.4)),
        ({'mode': 'curves', 'f': 'x', 'g': 'x', 'a': '0', 'b': '1'}, 422, None),
    ]
    for body, status, expected in inputs:
        response = client.post('/api/v1/applications/centroid', json=body)
        assert response.status_code == status, response.text
        if expected is not None:
            data = response.json()
            assert (data['x'], data['y']) == pytest.approx(expected)
            assert data['steps']
