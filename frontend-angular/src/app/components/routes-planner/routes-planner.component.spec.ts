import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { RoutesPlannerComponent } from './routes-planner.component';
import { RoutePlanResponse } from '../../models/api.models';

describe('RoutesPlannerComponent', () => {
  let fixture: ComponentFixture<RoutesPlannerComponent>;
  let component: RoutesPlannerComponent;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [RoutesPlannerComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), provideNoopAnimations()]
    });
    fixture = TestBed.createComponent(RoutesPlannerComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.match(() => true).forEach(req => req.flush(null, { status: 0, statusText: 'cleanup' }));
  });

  it('se crea con el primer corredor rapido activo', () => {
    expect(component).toBeTruthy();
    expect(component.activePresetIndex).toBe(0);
  });

  it('applyPreset actualiza el origen y destino seleccionados', () => {
    component.applyPreset(component.presets[2], 2);
    expect(component.activePresetIndex).toBe(2);
    expect(component.originName).toBe(component.presets[2].originName);
  });

  it('selectOriginPlace y selectDestPlace resuelven coordenadas reales de Lima', () => {
    component.selectOriginPlace('Surco');
    component.selectDestPlace('San Borja');
    expect(component.originLat).toBeCloseTo(-12.1288, 2);
    expect(component.destLat).toBeCloseTo(-12.0885, 2);
  });

  it('swapOriginAndDest invierte el punto de partida y el destino', () => {
    const oldOrigin = component.originName;
    const oldDest = component.destName;
    component.swapOriginAndDest();
    expect(component.originName).toBe(oldDest);
    expect(component.destName).toBe(oldOrigin);
  });

  it('clearOrigin limpia el campo de partida y restaura las sugerencias de Lima', () => {
    component.clearOrigin();
    expect(component.originName).toBe('');
    expect(component.originSuggestions.length).toBeGreaterThan(0);
  });

  it('renderiza sin lanzar errores', () => {
    expect(() => fixture.detectChanges()).not.toThrow();
  });

  it('expone los 6 medios de transporte y permite seleccionarlos', () => {
    expect(component.modeOptions.map(m => m.mode)).toEqual([
      'BICYCLE',
      'WALKING',
      'ELECTRIC_SCOOTER',
      'PUBLIC_TRANSIT',
      'CARPOOL',
      'CAR_SOLO'
    ]);
    component.selectedProfile = 'ELECTRIC_SCOOTER';
    expect(component.modeLabel({ mode: 'ELECTRIC_SCOOTER' } as any)).toBe('Scooter / Bici Eléctrica');
    expect(component.translateRouteTitle({ id: 'route-standard-direct', mode: 'PUBLIC_TRANSIT' } as any)).toBe(
      'Transporte Público Directo'
    );
  });

  it('usa el plan cacheado al instante sin mostrar barra de carga', () => {
    const cachedPlan: RoutePlanResponse = {
      recommendedRouteId: 'route-ai-green-corridor',
      baselineCarRoute: { id: 'route-baseline-car', mode: 'CAR_SOLO', distanceKm: 3, durationMinutes: 10, co2EmittedGrams: 510, co2SavedGrams: 0, potentialPoints: 0, caloriesBurned: 6, isAiRecommended: false, aiInsight: null, pathCoordinates: [[-12.1, -77.0], [-12.12, -77.02]], title: '', modeDisplayName: '', summary: '' },
      standardProfileRoute: { id: 'route-standard-direct', mode: 'ELECTRIC_SCOOTER', distanceKm: 3, durationMinutes: 9, co2EmittedGrams: 45, co2SavedGrams: 465, potentialPoints: 47, caloriesBurned: 24, isAiRecommended: false, aiInsight: null, pathCoordinates: [[-12.1, -77.0], [-12.12, -77.02]], title: '', modeDisplayName: '', summary: '' },
      aiGreenCorridorRoute: { id: 'route-ai-green-corridor', mode: 'ELECTRIC_SCOOTER', distanceKm: 3.1, durationMinutes: 9, co2EmittedGrams: 47, co2SavedGrams: 463, potentialPoints: 56, caloriesBurned: 25, isAiRecommended: true, aiInsight: null, pathCoordinates: [[-12.1, -77.0], [-12.12, -77.02]], title: '', modeDisplayName: '', summary: '' }
    };
    const api = (component as any).api;
    spyOn(api, 'getCachedRoutePlan').and.returnValue(cachedPlan);

    component.selectedProfile = 'ELECTRIC_SCOOTER';
    component.calculateRoutes();

    expect(component.loading).toBeFalse();
    expect(component.planResult).toBe(cachedPlan);
  });
});
